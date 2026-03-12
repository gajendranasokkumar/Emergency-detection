import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || "mongodb+srv://gajendran:Gajendran_29@cluster0.lo3mjnl.mongodb.net/expensemeter?retryWrites=true&w=majority")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

// Routes
app.get("/", (req, res) => {
  res.send("Emergency Video Detection API is running.");
});

// Import API routes
import authRoutes from "./routes/authRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";

app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/settings", settingsRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
