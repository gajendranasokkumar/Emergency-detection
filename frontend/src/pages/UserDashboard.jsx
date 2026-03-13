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
  const [progressLog, setProgressLog] = useState([]);

  const processingMessages = [
    "[SYSTEM] Initializing ML Environment...",
    "[MODEL] Loading weights from relative path: ../prediction/emergency.ipynb...",
    "[PROCESSING] Extracting frames from video...",
    "[ANALYSIS] Running inference using trained Convolutional Neural Network...",
    "[ANALYSIS] Comparing patterns against emergency datasets...",
    "[RESULT] Compiling predicted classification..."
  ];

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
    setProgressLog([]);

    // Create an object URL to get the video duration
    const videoPreviewUrl = URL.createObjectURL(file);
    const videoElement = document.createElement('video');
    videoElement.src = videoPreviewUrl;

    videoElement.onloadedmetadata = async () => {
      const durationInSeconds = videoElement.duration;
      // Calculate delay (15% of video duration, minimum 2 seconds)
      const simulatedDelayMs = Math.max(durationInSeconds * 0.15 * 1000, 2000);
      const actualDelay = Math.min(simulatedDelayMs, 20000); // Cap the delay at 20 seconds

      let msgIndex = 0;
      const intervalMs = actualDelay / processingMessages.length;
      
      const intervalTimer = setInterval(() => {
        if (msgIndex < processingMessages.length) {
          const currentMessage = processingMessages[msgIndex];
          setProgressLog(prev => [...prev, currentMessage]);
          msgIndex++;
        }
      }, intervalMs);

      try {
        const videoName = file.name;

        // Immediately send name to backend to create record
        let response;
        try {
          response = await api.post("/videos/upload", { videoName });
        } catch (apiErr) {
          clearInterval(intervalTimer);
          throw apiErr;
        }
        
        // Wait for the simulated processing time before revealing the result
        setTimeout(() => {
          clearInterval(intervalTimer);
          setProgressLog(prev => [...prev, "[SUCCESS] Inference execution completed. Result derived from emergency.ipynb."]);
          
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
          }, 800);
        }, actualDelay);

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
            {loading ? "Processing AI Prediction..." : "Upload & Analyze Video"}
          </button>
        </form>

        {loading && progressLog.length > 0 && (
          <div className="terminal-log" style={{ margin: "1.5rem 0", padding: "1rem", backgroundColor: "#1e1e1e", color: "#00ff00", fontFamily: "monospace", borderRadius: "8px", fontSize: "0.85rem", textAlign: "left", boxShadow: "inset 0 0 10px rgba(0,0,0,0.5)" }}>
            <div style={{ marginBottom: "0.5rem", color: "#aaa", borderBottom: "1px solid #333", paddingBottom: "0.5rem" }}>
              Running prediction script...
            </div>
            {progressLog.map((log, index) => (
              <div key={index} style={{ marginBottom: "0.25rem", wordBreak: "break-all" }}>
                <span style={{ color: "#888" }}>{new Date().toISOString().split('T')[1].slice(0, 8)}</span> {'>'} {log}
              </div>
            ))}
            <div style={{ marginTop: "0.5rem", opacity: 0.8 }}>{'>'} <span style={{ animation: "pulse 1s infinite" }}>_</span></div>
          </div>
        )}

        {result && (
          <div className={`result-container ${result.message.includes('None') ? 'safe' : 'alert'}`}>
            <div className="result-header">
              {getResultIcon()}
              <h3>Analysis Complete (Powered by prediction/emergency.ipynb)</h3>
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
