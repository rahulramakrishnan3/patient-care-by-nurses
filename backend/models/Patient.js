import mongoose from "mongoose";

const vitalValue = { default: "Not logged", type: mongoose.Schema.Types.Mixed };

const patientSchema = new mongoose.Schema(
  {
    age: { min: 0, required: true, type: Number },
    assignedNurse: { required: true, trim: true, type: String },
    attendingDoctor: { required: true, trim: true, type: String },
    carePlan: { required: true, trim: true, type: String },
    condition: { required: true, trim: true, type: String },
    diagnosis: { required: true, trim: true, type: String },
    gender: { required: true, trim: true, type: String },
    lastVitals: {
      bloodPressure: vitalValue,
      oxygen: vitalValue,
      pulse: vitalValue,
      temperature: vitalValue,
    },
    name: { required: true, trim: true, type: String },
    riskLevel: { enum: ["Low", "Moderate", "High"], required: true, type: String },
    room: { required: true, trim: true, type: String },
    status: {
      enum: ["Stable", "Needs review", "Critical"],
      required: true,
      type: String,
    },
  },
  { timestamps: true },
);

patientSchema.set("toJSON", {
  transform(_document, record) {
    record.id = record._id.toString();
    delete record._id;
    delete record.__v;
    delete record.createdAt;
    delete record.updatedAt;
    return record;
  },
});

export const Patient = mongoose.model("Patient", patientSchema);
