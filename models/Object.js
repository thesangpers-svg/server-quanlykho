import mongoose from "mongoose";

const attributeSchema = new mongoose.Schema({
  key: String,
  value: String,
});

const objectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  attributes: [attributeSchema],
});

export default mongoose.model("Object", objectSchema);