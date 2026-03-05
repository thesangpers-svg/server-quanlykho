import mongoose from "mongoose";

const exportSchema = new mongoose.Schema(
  {
    name: String,
    attributes: [
      {
        key: String,
        value: String,
      },
    ],
    quantity: Number,
    exportedBy: String, // 🔥 người xuất
  },
  { timestamps: true }
);

export default mongoose.model("Export", exportSchema);