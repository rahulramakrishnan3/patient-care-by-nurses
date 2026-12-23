import mongoose from "mongoose";

const careLogSchema = new mongoose.Schema(
  {
    activities: {
      hygiene: { default: "", type: String },
      meals: { default: "", type: String },
      medication: { default: "", type: String },
      mobility: { default: "", type: String },
    },
    alertLevel: {
      enum: ["Stable", "Needs review", "Critical"],
      required: true,
      type: String,
    },
    authorName: { required: true, type: String },
    authorRole: { enum: ["Doctor", "Nurse"], required: true, type: String },
    followUpNeeded: { default: false, type: Boolean },
    notes: { required: true, trim: true, type: String },
    patientId: {
      ref: "Patient",
      required: true,
      type: mongoose.Schema.Types.ObjectId,
    },
    recordedAt: { required: true, type: Date },
    vitals: {
      bloodPressure: { required: true, type: mongoose.Schema.Types.Mixed },
      oxygen: { required: true, type: mongoose.Schema.Types.Mixed },
      pulse: { required: true, type: mongoose.Schema.Types.Mixed },
      temperature: { required: true, type: mongoose.Schema.Types.Mixed },
    },
  },
  { timestamps: true },
);

careLogSchema.set("toJSON", {
  transform(_document, record) {
    record.id = record._id.toString();
    record.patientId = record.patientId.toString();
    delete record._id;
    delete record.__v;
    delete record.updatedAt;
    return record;
  },
});

export const CareLog = mongoose.model("CareLog", careLogSchema);
