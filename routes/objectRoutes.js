import express from "express";
import ObjectModel from "../models/Object.js";

const router = express.Router();

/* ================= CREATE ================= */
router.post("/", async (req, res) => {
  try {
    console.log("BODY RECEIVED:", req.body);

    const { name, attributes } = req.body;

    // kiểm tra bắt buộc
    if (!name) {
      return res.status(400).json({ message: "Thiếu mã sản phẩm" });
    }

    // kiểm tra trùng
    const existing = await ObjectModel.findOne({ name });
    if (existing) {
      return res.status(400).json({
        message: "Mã sản phẩm đã tồn tại",
      });
    }

    const newObject = await ObjectModel.create({
      name,
      attributes: attributes || [],
    });

    res.json(newObject);

  } catch (err) {
    console.error("CREATE ERROR:", err);
    res.status(500).json({
      message: "Lỗi server khi tạo sản phẩm",
      error: err.message,
    });
  }
});

/* ================= GET ALL ================= */
router.get("/", async (req, res) => {
  try {
    const objects = await ObjectModel.find();
    res.json(objects);
  } catch (err) {
    res.status(500).json(err);
  }
});

/* ================= UPDATE ================= */
router.put("/:id", async (req, res) => {
  try {
    const updated = await ObjectModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: "after" }
    );

    res.json(updated);

  } catch (err) {
    console.error("UPDATE ERROR:", err);
    res.status(500).json(err);
  }
});

/* ================= DELETE ================= */
router.delete("/:id", async (req, res) => {
  try {
    await ObjectModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json(err);
  }
});

export default router;