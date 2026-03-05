import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import objectRoutes from "./routes/objectRoutes.js";
import importRoutes from "./routes/importRoutes.js";
import exportRoutes from "./routes/exportRoutes.js";


import { setServers } from "node:dns/promises";
setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", authRoutes);
app.use("/api/objects", objectRoutes);
app.use("/api/imports", importRoutes);
app.use("/api/exports", exportRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);