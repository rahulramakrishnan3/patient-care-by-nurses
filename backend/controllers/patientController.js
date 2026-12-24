import mongoose from "mongoose";
import { CareLog } from "../models/CareLog.js";
import { Patient } from "../models/Patient.js";
import { buildPatientQueryOptions } from "../utils/patientQuery.js";

export async function listPatients(request, response, next) {
  try {
    const options = buildPatientQueryOptions(request.query, request.user);
    if (options.error) {
      return response.status(400).json({ message: options.error });
    }

    const patients = await Patient.find(options.query).sort(options.sort);
    return response.json({ patients: patients.map((patient) => patient.toJSON()) });
  } catch (error) {
    return next(error);
  }
}

export async function createPatient(request, response, next) {
  try {
    const patient = await Patient.create({
      ...request.body,
      age: Number(request.body.age),
    });
    return response.status(201).json({ patient: patient.toJSON() });
  } catch (error) {
    return next(error);
  }
}

export async function getPatient(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.patientId)) {
      return response.status(404).json({ message: "Patient not found." });
    }

    const patient = await Patient.findById(request.params.patientId);

    if (
      !patient ||
      (request.user.role === "Nurse" && patient.assignedNurse !== request.user.name)
    ) {
      return response.status(404).json({ message: "Patient not found." });
    }

    return response.json({ patient: patient.toJSON() });
  } catch (error) {
    return next(error);
  }
}

export async function updatePatient(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.patientId)) {
      return response.status(404).json({ message: "Patient not found." });
    }

    const editableFields = [
      "name",
      "age",
      "gender",
      "room",
      "condition",
      "diagnosis",
      "riskLevel",
      "status",
      "assignedNurse",
      "attendingDoctor",
      "carePlan",
    ];
    const updates = Object.fromEntries(
      editableFields
        .filter((field) => request.body[field] !== undefined)
        .map((field) => [field, request.body[field]]),
    );

    if (!Object.keys(updates).length) {
      return response.status(400).json({
        message: "No editable patient fields provided.",
      });
    }

    if (updates.age !== undefined) {
      updates.age = Number(updates.age);
    }

    const patient = await Patient.findByIdAndUpdate(
      request.params.patientId,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!patient) {
      return response.status(404).json({ message: "Patient not found." });
    }

    return response.json({ patient: patient.toJSON() });
  } catch (error) {
    return next(error);
  }
}

export async function deletePatient(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.patientId)) {
    return response.status(404).json({ message: "Patient not found." });
  }

  let session;
  try {
    session = await mongoose.startSession();
    let patientFound = false;

    await session.withTransaction(async () => {
      const patient = await Patient.findByIdAndDelete(request.params.patientId)
        .session(session);
      if (!patient) return;

      patientFound = true;
      await CareLog.deleteMany({ patientId: patient._id }).session(session);
    });

    if (!patientFound) {
      return response.status(404).json({ message: "Patient not found." });
    }

    return response.status(204).end();
  } catch (error) {
    return next(error);
  } finally {
    if (session) await session.endSession();
  }
}
