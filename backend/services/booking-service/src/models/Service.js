import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    duration: { type: Number, required: true }, // minutes
    price: { type: Number, required: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

ServiceSchema.index({ key: 1 });

export default mongoose.model("Service", ServiceSchema);
