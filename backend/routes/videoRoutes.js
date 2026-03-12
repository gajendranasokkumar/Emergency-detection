import express from "express";
import { uploadVideo, getAllVideos, deleteVideo } from "../controllers/videoController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/upload", protect, uploadVideo);
router.get("/", protect, adminOnly, getAllVideos);
router.delete("/:id", protect, adminOnly, deleteVideo);

export default router;
