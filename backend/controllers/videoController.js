import Video from "../models/Video.js";
import Settings from "../models/Settings.js";

// ML Simulation Logic
const simulateMLPrediction = (videoName) => {
  const lowerName = videoName.toLowerCase();
  if (lowerName.includes("f")) return "Fire";
  if (lowerName.includes("a")) return "Accident";
  return "None";
};
export const uploadVideo = async (req, res) => {
  try {
    const { videoName } = req.body;

    if (!videoName) {
      return res.status(400).json({ message: "Video name is missing" });
    }

    const result = simulateMLPrediction(videoName);

    let settings = await Settings.findOne();
    
    let emergencyNumber = "911";
    if (settings) {
      if (result === "Fire") emergencyNumber = settings.fireNumber || "911";
      else if (result === "Accident") emergencyNumber = settings.accidentNumber || "911";
    }

    const video = await Video.create({
      videoName,
      uploadedBy: req.user._id,
      result,
      contactNumber: emergencyNumber
    });

    res.status(201).json({
      message: `ML Model Prediction: ${result} Detected`,
      emergencyNumber,
      video
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllVideos = async (req, res) => {
  try {
    const videos = await Video.find({}).populate("uploadedBy", "username").sort({ createdAt: -1 });
    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    // Only allow admins to delete
    if (req.user.role !== "admin") {
      return res.status(401).json({ message: "User not authorized" });
    }

    await video.deleteOne();

    res.json({ message: "Video removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
