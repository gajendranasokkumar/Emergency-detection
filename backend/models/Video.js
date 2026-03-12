import mongoose from "mongoose";

const videoSchema = new mongoose.Schema({
  videoName: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  result: {
    type: String,
    enum: ["Fire", "Accident", "None"],
    required: true
  },
  contactNumber: {
    type: String,
    required: true
  },
}, { timestamps: true });

export default mongoose.model("Video", videoSchema);
