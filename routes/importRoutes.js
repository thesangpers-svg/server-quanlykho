import express from "express";
import ObjectModel from "../models/Object.js";
import StockModel from "../models/Stock.js";
import ImportModel from "../models/Import.js";

const router = express.Router();

/* ================= NHẬP HÀNG ================= */
router.post("/", async (req, res) => {
  try {
    const { code, quantity, user } = req.body;

    if (!code || !quantity || !user) {
      return res.status(400).json({
        message: "Thiếu dữ liệu nhập hàng",
      });
    }

    const object = await ObjectModel.findOne({
      name: code.trim(),
    });

    if (!object) {
      return res.status(404).json({
        message: "Không tìm thấy mã sản phẩm",
      });
    }

    // 1️⃣ Lưu lịch sử nhập
    await ImportModel.create({
      name: object.name,
      attributes: object.attributes,
      quantity: Number(quantity),
      importedBy: user,
    });

    // 2️⃣ Cộng tồn kho
    await StockModel.findOneAndUpdate(
      { name: object.name },
      {
        $inc: { quantity: Number(quantity) },
        $setOnInsert: {
          attributes: object.attributes,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
      }
    );

    res.json({ message: "Nhập hàng thành công" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
});

/* ================= LẤY TỒN KHO ================= */
router.get("/stocks", async (req, res) => {
  try {
    const stocks = await StockModel.find();
    res.json(stocks);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

/* ================= LẤY LỊCH SỬ NHẬP ================= */
router.get("/history", async (req, res) => {
  try {
    const history = await ImportModel.find().sort({
      createdAt: -1,
    });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});
// ================= XÓA LỊCH SỬ =================
router.delete("/:id", async (req, res) => {
  try {
    const importItem = await ImportModel.findById(req.params.id);

    if (!importItem) {
      return res.status(404).json({ message: "Không tìm thấy bản ghi" });
    }

    // 🔥 Trừ lại tồn kho
    await StockModel.findOneAndUpdate(
      { name: importItem.name },
      { $inc: { quantity: -importItem.quantity } }
    );

    await ImportModel.findByIdAndDelete(req.params.id);

    res.json({ message: "Xóa thành công" });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});
// ================= SỬA LỊCH SỬ =================
router.put("/:id", async (req, res) => {
  try {
    const { quantity } = req.body;

    const oldImport = await ImportModel.findById(req.params.id);

    if (!oldImport) {
      return res.status(404).json({ message: "Không tìm thấy bản ghi" });
    }

    const difference = Number(quantity) - oldImport.quantity;

    // 🔥 Cập nhật lại tồn kho
    await StockModel.findOneAndUpdate(
      { name: oldImport.name },
      { $inc: { quantity: difference } }
    );

    oldImport.quantity = Number(quantity);
    await oldImport.save();

    res.json({ message: "Cập nhật thành công" });

  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

export default router;