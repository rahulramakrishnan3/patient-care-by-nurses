import { CareLog } from "../models/CareLog.js";
import { Patient } from "../models/Patient.js";

export async function listCareLogs(request, response, next) {
  try {
    let query = {};

    if (request.user.role === "Nurse") {
      const assignedPatients = await Patient.find({
        assignedNurse: request.user.name,
      }).select("_id");
      query = { patientId: { $in: assignedPatients.map((patient) => patient._id) } };
    }

    const careLogs = await CareLog.find(query).sort({ recordedAt: -1 });
    return response.json({ careLogs: careLogs.map((log) => log.toJSON()) });
  } catch (error) {
    return next(error);
  }
}

export async function createCareLog(request, response, next) {
  try {
    const patient = await Patient.findById(request.body.patientId);

    if (
      !patient ||
      (request.user.role === "Nurse" && patient.assignedNurse !== request.user.name)
    ) {
      return response.status(404).json({ message: "Patient not found." });
    }

    const careLog = await CareLog.create({
      ...request.body,
      authorName: request.user.name,
      authorRole: request.user.role,
      patientId: patient._id,
    });

    patient.lastVitals = request.body.vitals;
    patient.status = request.body.alertLevel;
    await patient.save();

    return response.status(201).json({ careLog: careLog.toJSON() });
  } catch (error) {
    return next(error);
  }
}
