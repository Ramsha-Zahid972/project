import mongoose from "mongoose";

const evaluatorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  qualification: { type: String, required: true },
  experience: { type: String, required: true },
  password: { type: String, required: true }, // hashed before save
}, { timestamps: true });

export default mongoose.model("Evaluator", evaluatorSchema);
