import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    duration: { type: Number, required: true }, // minutes
    price: { type: Number, required: true },
    description: { type: String, default: "" },
    // list of staffIds (business-facing IDs) assigned to this service
    staffIds: { type: [String], default: [] },
    // Reference to ServiceCollection
    collectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceCollection",
      required: false,
    },
    // Image fields (optional)
    imageUrl: {
      type: String,
      default: null,
    },
    imagePublicId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

ServiceSchema.index({ key: 1 });
ServiceSchema.index({ collectionId: 1 });

export default mongoose.model("Service", ServiceSchema);
