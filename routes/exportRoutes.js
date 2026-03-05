import express from "express";
import ObjectModel from "../models/Object.js";
import StockModel from "../models/Stock.js";
import ExportModel from "../models/Export.js";

const router = express.Router();

/* ================= XUẤT HÀNG ================= */
router.post("/", async (req, res) => {
  try {
    const { code, quantity, user } = req.body;

    if (!code || !quantity || !user) {
      return res.status(400).json({ message: "Thiếu dữ liệu" });
    }

    const object = await ObjectModel.findOne({
      name: code.trim(),
    });

    if (!object) {
      return res.status(404).json({
        message: "Không tìm thấy sản phẩm",
      });
    }

    const stock = await StockModel.findOne({
      name: object.name,
    });

    if (!stock || stock.quantity < quantity) {
      return res.status(400).json({
        message: "Không đủ tồn kho",
      });
    }

    // 1️⃣ Trừ tồn kho
    await StockModel.findOneAndUpdate(
      { name: object.name },
      { $inc: { quantity: -Number(quantity) } }
    );

    // 2️⃣ Lưu lịch sử xuất
    await ExportModel.create({
      name: object.name,
      attributes: object.attributes,
      quantity: Number(quantity),
      exportedBy: user,
    });

    res.json({ message: "Xuất hàng thành công" });

  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

/* ================= LỊCH SỬ XUẤT ================= */
router.get("/history", async (req, res) => {
  const history = await ExportModel.find().sort({
    createdAt: -1,
  });
  res.json(history);
});
// ================= XÓA LỊCH SỬ XUẤT =================
router.delete("/:id", async (req, res) => {
  try {
    const exportItem = await ExportModel.findById(req.params.id);

    if (!exportItem) {
      return res.status(404).json({ message: "Không tìm thấy bản ghi" });
    }

    // 🔥 Cộng lại tồn kho
    await StockModel.findOneAndUpdate(
      { name: exportItem.name },
      { $inc: { quantity: exportItem.quantity } }
    );

    await ExportModel.findByIdAndDelete(req.params.id);

    res.json({ message: "Xóa thành công" });

  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});
// ================= SỬA LỊCH SỬ XUẤT =================
router.put("/:id", async (req, res) => {
  try {
    const { quantity } = req.body;

    const oldExport = await ExportModel.findById(req.params.id);

    if (!oldExport) {
      return res.status(404).json({ message: "Không tìm thấy bản ghi" });
    }

    const stock = await StockModel.findOne({
      name: oldExport.name,
    });

    const difference = Number(quantity) - oldExport.quantity;

    // Nếu tăng số lượng xuất → phải kiểm tra tồn
    if (difference > 0 && stock.quantity < difference) {
      return res.status(400).json({
        message: "Không đủ tồn kho để tăng số lượng xuất",
      });
    }

    // 🔥 Cập nhật tồn kho
    await StockModel.findOneAndUpdate(
      { name: oldExport.name },
      { $inc: { quantity: -difference } }
    );

    oldExport.quantity = Number(quantity);
    await oldExport.save();

    res.json({ message: "Cập nhật thành công" });

  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
});
export default router;