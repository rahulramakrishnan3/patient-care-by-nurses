import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      lowercase: true,
      required: true,
      trim: true,
      type: String,
      unique: true,
    },
    name: { required: true, trim: true, type: String },
    password: { required: true, select: false, type: String },
    role: { enum: ["Doctor", "Nurse"], required: true, type: String },
  },
  { timestamps: true },
);

userSchema.set("toJSON", {
  transform(_document, record) {
    record.id = record._id.toString();
    delete record._id;
    delete record.__v;
    delete record.password;
    delete record.createdAt;
    delete record.updatedAt;
    return record;
  },
});

export const User = mongoose.model("User", userSchema);
