import mongoose from "mongoose";
import { CARE_SUPPLIES } from "../data/careSupplies.js";
import { Patient } from "../models/Patient.js";
import { SupplyRequest } from "../models/SupplyRequest.js";

function getBilling(items, savedTotal) {
  const suppliesById = new Map(CARE_SUPPLIES.map((supply) => [supply.id, supply]));
  const pricedItems = items.map((item) => {
    const supply = suppliesById.get(item.supplyId);
    return {
      ...item.toObject(),
      unitPrice: item.unitPrice ?? supply?.unitPrice ?? 0,
    };
  });
  const calculatedTotal = pricedItems.reduce(
    (total, item) => total + item.quantity * item.unitPrice,
    0,
  );
  return { items: pricedItems, totalAmount: savedTotal ?? calculatedTotal };
}

export function listSupplies(_request, response) {
  return response.json({ supplies: CARE_SUPPLIES });
}

export async function listSupplyRequests(request, response, next) {
  try {
    let query = {};
    if (request.user.role === "Nurse") {
      const patients = await Patient.find({ assignedNurse: request.user.name }).select("_id");
      query = { patientId: { $in: patients.map((patient) => patient._id) } };
    }
    const requests = await SupplyRequest.find(query)
      .sort({ createdAt: -1 })
      .populate("patientId", "name room")
      .populate("requestedBy", "name")
      .populate("decisionBy", "name")
      .populate("consentObtainedBy", "name");
    return response.json({
      requests: requests.map((entry) => {
        const patient = entry.patientId;
        const requester = entry.requestedBy;
        const billing = getBilling(entry.items, entry.totalAmount);
        return {
          id: entry._id.toString(),
          items: billing.items,
          patient: {
            id: patient?._id.toString() ?? "",
            name: patient?.name ?? "Deleted patient",
            room: patient?.room ?? "",
          },
          requestedBy: {
            id: requester?._id.toString() ?? "",
            name: requester?.name ?? "Deleted user",
          },
          decisionBy: entry.decisionBy
            ? { id: entry.decisionBy._id.toString(), name: entry.decisionBy.name }
            : null,
          consentObtainedBy: entry.consentObtainedBy
            ? { id: entry.consentObtainedBy._id.toString(), name: entry.consentObtainedBy.name }
            : null,
          consentConfirmed: entry.consentConfirmed,
          decidedAt: entry.decidedAt,
          status: entry.status,
          totalAmount: billing.totalAmount,
          currency: entry.currency ?? "INR",
          createdAt: entry.createdAt,
        };
      }),
    });
  } catch (error) {
    return next(error);
  }
}

export async function createSupplyRequest(request, response, next) {
  try {
    const { patientId, items } = request.body || {};
    if (!mongoose.isValidObjectId(patientId)) {
      return response.status(400).json({ message: "Choose a valid patient." });
    }
    if (!Array.isArray(items) || !items.length) {
      return response.status(400).json({ message: "Add at least one supply to the basket." });
    }

    const patient = await Patient.findById(patientId);
    if (
      !patient ||
      (request.user.role === "Nurse" && patient.assignedNurse !== request.user.name)
    ) {
      return response.status(404).json({ message: "Patient not found." });
    }

    const suppliesById = new Map(CARE_SUPPLIES.map((supply) => [supply.id, supply]));
    const normalizedItems = [];
    for (const item of items) {
      if (!item || typeof item !== "object") {
        return response.status(400).json({ message: "Each basket item must be an object." });
      }
      const supply = suppliesById.get(item.supplyId);
      const quantity = Number(item.quantity);
      if (!supply || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
        return response.status(400).json({
          message: "Each basket item must be a listed supply with a quantity from 1 to 100.",
        });
      }
      const existing = normalizedItems.find((entry) => entry.supplyId === supply.id);
      if (existing && existing.quantity + quantity > 100) {
        return response.status(400).json({ message: "A supply quantity cannot exceed 100." });
      }
      if (existing) existing.quantity += quantity;
      else {
        normalizedItems.push({
          name: supply.name,
          quantity,
          supplyId: supply.id,
          unit: supply.unit,
          unitPrice: supply.unitPrice,
        });
      }
    }

    const supplyRequest = await SupplyRequest.create({
      items: normalizedItems,
      patientId: patient._id,
      requestedBy: request.user._id,
      totalAmount: normalizedItems.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0,
      ),
    });
    return response.status(201).json({
      request: {
        ...supplyRequest.toJSON(),
        patient: { id: patient.id, name: patient.name, room: patient.room },
        requester: { id: request.user.id, name: request.user.name },
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function decideSupplyRequest(request, response, next) {
  try {
    const { decision, patientConsent } = request.body || {};
    if (!mongoose.isValidObjectId(request.params.requestId)) {
      return response.status(404).json({ message: "Supply request not found." });
    }
    if (!["Accepted", "Declined"].includes(decision)) {
      return response.status(400).json({ message: "Choose Accept or Decline." });
    }
    if (decision === "Accepted" && patientConsent !== true) {
      return response.status(400).json({
        message: "Confirm that the patient or authorized representative agreed before accepting.",
      });
    }

    const existing = await SupplyRequest.findById(request.params.requestId);
    if (!existing) {
      return response.status(404).json({ message: "Supply request not found." });
    }
    const patient = await Patient.findById(existing.patientId);
    if (
      !patient ||
      (request.user.role === "Nurse" && patient.assignedNurse !== request.user.name)
    ) {
      return response.status(404).json({ message: "Supply request not found." });
    }

    const now = new Date();
    const billing = getBilling(existing.items, existing.totalAmount);
    const updates = {
      items: billing.items,
      totalAmount: billing.totalAmount,
      status: decision,
      decisionBy: request.user._id,
      decidedAt: now,
      consentConfirmed: decision === "Accepted",
      currency: existing.currency ?? "INR",
    };
    if (decision === "Accepted") {
      updates.consentObtainedBy = request.user._id;
      updates.consentObtainedAt = now;
    }
    const decided = await SupplyRequest.findOneAndUpdate(
      { _id: existing._id, status: "Pending" },
      { $set: updates },
      { new: true, runValidators: true },
    )
      .populate("patientId", "name room")
      .populate("requestedBy", "name")
      .populate("decisionBy", "name")
      .populate("consentObtainedBy", "name");

    if (!decided) {
      return response.status(409).json({ message: "This supply request has already been decided." });
    }

    return response.json({
      request: {
        id: decided._id.toString(),
        items: decided.items,
        patient: {
          id: decided.patientId._id.toString(),
          name: decided.patientId.name,
          room: decided.patientId.room,
        },
        requestedBy: {
          id: decided.requestedBy._id.toString(),
          name: decided.requestedBy.name,
        },
        decisionBy: {
          id: decided.decisionBy._id.toString(),
          name: decided.decisionBy.name,
        },
        consentObtainedBy: decided.consentObtainedBy
          ? { id: decided.consentObtainedBy._id.toString(), name: decided.consentObtainedBy.name }
          : null,
        consentConfirmed: decided.consentConfirmed,
        decidedAt: decided.decidedAt,
        status: decided.status,
        totalAmount: decided.totalAmount,
        currency: decided.currency,
        createdAt: decided.createdAt,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listPatientSupplyRequests(request, response, next) {
  try {
    const { patientId } = request.params;
    if (!mongoose.isValidObjectId(patientId)) {
      return response.status(404).json({ message: "Patient not found." });
    }
    const patient = await Patient.findById(patientId);
    if (
      !patient ||
      (request.user.role === "Nurse" && patient.assignedNurse !== request.user.name)
    ) {
      return response.status(404).json({ message: "Patient not found." });
    }

    const requests = await SupplyRequest.find({ patientId: patient._id })
      .sort({ createdAt: -1 })
      .populate("requestedBy", "name")
      .populate("decisionBy", "name")
      .populate("consentObtainedBy", "name");
    return response.json({
      requests: requests.map((entry) => {
        const billing = getBilling(entry.items, entry.totalAmount);
        return {
          id: entry._id.toString(),
          items: billing.items,
          status: entry.status,
          totalAmount: billing.totalAmount,
          currency: entry.currency ?? "INR",
          consentConfirmed: entry.consentConfirmed,
          consentObtainedAt: entry.consentObtainedAt,
          consentObtainedBy: entry.consentObtainedBy?.name ?? null,
          decisionBy: entry.decisionBy?.name ?? null,
          decidedAt: entry.decidedAt,
          requestedBy: entry.requestedBy?.name ?? "Deleted user",
          createdAt: entry.createdAt,
        };
      }),
    });
  } catch (error) {
    return next(error);
  }
}
