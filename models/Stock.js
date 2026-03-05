import mongoose from "mongoose";

const stockSchema = new mongoose.Schema(
  {
    name: { type: String, unique: true },
    attributes: [
      {
        key: String,
        value: String,
      },
    ],
    quantity: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Stock", stockSchema);