import mongoose from "mongoose";
import { Patient } from "../models/Patient.js";

export async function listPatients(request, response, next) {
  try {
    const query =
      request.user.role === "Doctor"
        ? {}
        : { assignedNurse: request.user.name };
    const patients = await Patient.find(query).sort({ name: 1 });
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
