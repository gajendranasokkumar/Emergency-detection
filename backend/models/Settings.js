import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema({
  fireNumber: {
    type: String,
    default: "911"
  },
  accidentNumber: {
    type: String,
    default: "911"
  }
}, { timestamps: true });

export default mongoose.model("Settings", settingsSchema);
