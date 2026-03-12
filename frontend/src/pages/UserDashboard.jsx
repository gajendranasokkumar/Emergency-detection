import { useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { UploadCloud, CheckCircle, AlertTriangle } from "lucide-react";

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a video file");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    // Create an object URL to get the video duration
    const videoPreviewUrl = URL.createObjectURL(file);
    const videoElement = document.createElement('video');
    videoElement.src = videoPreviewUrl;

    videoElement.onloadedmetadata = async () => {
      const durationInSeconds = videoElement.duration;
      // Calculate delay (15% of video duration, minimum 2 seconds)
      const simulatedDelayMs = Math.max(durationInSeconds * 0.15 * 1000, 2000);

      try {
        const videoName = file.name;

        // Immediately send name to backend to create record
        const response = await api.post("/videos/upload", {
          videoName
        });
        
        // Wait for the simulated processing time before revealing the result
        setTimeout(() => {
          setResult({
            message: response.data.message,
            emergencyNumber: response.data.emergencyNumber
          });
          setLoading(false);
          setFile(null);
          // Reset file input element
          document.getElementById('video-upload').value = "";
          URL.revokeObjectURL(videoPreviewUrl);
        }, Math.min(simulatedDelayMs, 10000)); // Cap the delay at 10 seconds

      } catch (err) {
        console.error(err);
        setError(err?.response?.data?.message || err.message || "Analysis failed");
        setLoading(false);
        URL.revokeObjectURL(videoPreviewUrl);
      }
    };

    // Fallback if metadata fails to load within a reasonable time
    videoElement.onerror = () => {
      setError("Failed to process video metadata");
      setLoading(false);
      URL.revokeObjectURL(videoPreviewUrl);
    };
  };

  const getResultIcon = () => {
    if (!result) return null;
    if (result.message.includes("Fire")) return <AlertTriangle className="text-danger" size={24} />;
    if (result.message.includes("Accident")) return <AlertTriangle className="text-warning" size={24} />;
    return <CheckCircle className="text-success" size={24} />;
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Emergency Video Upload</h2>
        <p>Upload a video for instant ML analysis</p>
      </div>

      <div className="upload-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Video File</label>
            <div className="file-upload-wrapper">
              <input
                type="file"
                id="video-upload"
                accept="video/*"
                onChange={handleFileChange}
                required
                className="file-input"
              />
              <div className="file-upload-display">
                <UploadCloud size={24} />
                <span>{file ? file.name : "Choose a video file or drag it here"}</span>
              </div>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button 
            type="submit" 
            className="btn btn-primary btn-block upload-btn"
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Upload & Analyze Video"}
          </button>
        </form>

        {result && (
          <div className={`result-container ${result.message.includes('None') ? 'safe' : 'alert'}`}>
            <div className="result-header">
              {getResultIcon()}
              <h3>Analysis Complete</h3>
            </div>
            <p className="result-text">{result.message}</p>
            
            {!result.message.includes('None') && result.emergencyNumber && (
              <div style={{ marginTop: "1rem", backgroundColor: "#fef2f2", padding: "1rem", borderRadius: "8px", border: "1px solid #fecaca" }}>
                  <p style={{ color: "#991b1b", fontWeight: "bold", marginBottom: "0.25rem" }}>EMERGENCY ACTION REQUIRED</p>
                  <p style={{ color: "#991b1b", fontSize: "0.95rem" }}>
                    Please immediately contact emergency services at: <strong style={{ fontSize: "1.2rem", marginLeft: "0.5rem" }}>{result.emergencyNumber}</strong>
                  </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
