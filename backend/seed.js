import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { CareLog } from "./models/CareLog.js";
import { Patient } from "./models/Patient.js";
import { User } from "./models/User.js";

await connectDB();

try {
  const password = await bcrypt.hash("password123", 12);
  const doctor = await User.findOneAndUpdate(
    { email: "dr.smith@hospital.com" },
    {
      $set: { name: "Dr. Smith", password, role: "Doctor" },
      $setOnInsert: { email: "dr.smith@hospital.com" },
    },
    { new: true, upsert: true, runValidators: true },
  );
  const nurse = await User.findOneAndUpdate(
    { email: "nurse.sarah@hospital.com" },
    {
      $set: { name: "Sarah Williams", password, role: "Nurse" },
      $setOnInsert: { email: "nurse.sarah@hospital.com" },
    },
    { new: true, upsert: true, runValidators: true },
  );
  const patient = await Patient.findOneAndUpdate(
    { name: "John Martinez", room: "101" },
    {
      $setOnInsert: {
        age: 65,
        assignedNurse: nurse.name,
        attendingDoctor: doctor.name,
        carePlan: "Daily blood pressure monitoring and medication compliance.",
        condition: "Hypertension",
        diagnosis: "Essential Hypertension",
        gender: "Male",
        lastVitals: {
          bloodPressure: "138/85",
          oxygen: 98,
          pulse: 72,
          temperature: 98.6,
        },
        name: "John Martinez",
        riskLevel: "Moderate",
        room: "101",
        status: "Stable",
      },
    },
    { new: true, upsert: true, runValidators: true },
  );

  await CareLog.updateOne(
    { patientId: patient._id, notes: "Sample record created by the seed command." },
    {
      $setOnInsert: {
        activities: {
          hygiene: "Assisted bath completed",
          meals: "Full diet consumed",
          medication: "Medication administered",
          mobility: "Ambulating independently",
        },
        alertLevel: "Stable",
        authorName: nurse.name,
        authorRole: "Nurse",
        followUpNeeded: false,
        notes: "Sample record created by the seed command.",
        patientId: patient._id,
        recordedAt: new Date(),
        vitals: {
          bloodPressure: "138/85",
          oxygen: 98,
          pulse: 72,
          temperature: 98.6,
        },
      },
    },
    { upsert: true, runValidators: true },
  );

  console.log("Seed records are ready.");
  console.log("Doctor: dr.smith@hospital.com / password123");
  console.log("Nurse: nurse.sarah@hospital.com / password123");
} finally {
  await mongoose.disconnect();
}
