import mongoose from "mongoose";

const importSchema = new mongoose.Schema(
  {
    name: String,
    attributes: [
      {
        key: String,
        value: String,
      },
    ],
    quantity: Number,

    importedBy: String, // 🔥 thêm dòng này
  },
  { timestamps: true } // tự tạo createdAt
);

export default mongoose.model("Import", importSchema);