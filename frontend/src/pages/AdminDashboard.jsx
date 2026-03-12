import { useState, useEffect } from "react";
import api from "../services/api";
import { format } from "date-fns";
import { Shield, Eye, Phone, AlertTriangle, FileVideo, Settings as SettingsIcon, Save, Trash2 } from "lucide-react";

const AdminDashboard = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [fireNumber, setFireNumber] = useState("");
  const [accidentNumber, setAccidentNumber] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");

  const fetchVideos = async () => {
    try {
      const response = await api.get("/videos");
      setVideos(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch videos");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this video record?")) {
      try {
        await api.delete(`/videos/${id}`);
        setVideos(videos.filter(v => v._id !== id));
      } catch (err) {
        alert(err.response?.data?.message || "Failed to delete video");
      }
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await api.get("/settings");
      if (response.data) {
        setFireNumber(response.data.fireNumber || "");
        setAccidentNumber(response.data.accidentNumber || "");
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    }
  };

  useEffect(() => {
    fetchVideos();
    fetchSettings();
  }, []);

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMessage("");
    try {
      await api.put("/settings", { fireNumber, accidentNumber });
      setSettingsMessage("Settings saved successfully.");
      setTimeout(() => setSettingsMessage(""), 3000);
    } catch (err) {
      setSettingsMessage(err.response?.data?.message || "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const getResultBadge = (result) => {
    switch (result) {
      case "Fire":
        return <span className="badge badge-danger"><AlertTriangle size={12} className="mr-1"/> Fire</span>;
      case "Accident":
        return <span className="badge badge-warning"><AlertTriangle size={12} className="mr-1"/> Accident</span>;
      default:
        return <span className="badge badge-success"><Shield size={12} className="mr-1"/> None</span>;
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div className="header-title">
          <Shield size={28} className="text-primary" />
          <h2>Admin Command Center</h2>
        </div>
        <button className="btn btn-outline btn-sm" onClick={fetchVideos}>
          Refresh Data
        </button>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: "1rem", gap: "0.5rem" }}>
          <SettingsIcon size={20} className="text-primary" />
          <h3 style={{ margin: 0 }}>System Configuration</h3>
        </div>
        <form onSubmit={handleUpdateSettings} style={{ display: "flex", gap: "1rem", alignItems: "flex-end", flexWrap: "wrap" }}>
          <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: "200px" }}>
            <label>Fire Emergency Number</label>
            <input
              type="text"
              className="form-control"
              value={fireNumber}
              onChange={(e) => setFireNumber(e.target.value)}
              required
              placeholder="e.g. 911 (Fire)"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: "200px" }}>
            <label>Accident Emergency Number</label>
            <input
              type="text"
              className="form-control"
              value={accidentNumber}
              onChange={(e) => setAccidentNumber(e.target.value)}
              required
              placeholder="e.g. 911 (Police/Medical)"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={savingSettings}>
            <Save size={16} className="mr-2" />
            {savingSettings ? "Saving..." : "Save Config"}
          </button>
        </form>
        {settingsMessage && (
          <p style={{ marginTop: "0.5rem", fontSize: "0.9rem", color: settingsMessage.includes("Failed") ? "var(--danger)" : "var(--success)" }}>
            {settingsMessage}
          </p>
        )}
      </div>

      {error ? (
        <div className="error-message">{error}</div>
      ) : loading ? (
        <div className="loading-state">Loading emergency records...</div>
      ) : (
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Video Name</th>
                <th>Result</th>
                <th>Uploaded By</th>
                <th>Global Number Appended</th>
                <th>Date / Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {videos.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center empty-state">
                    No emergency videos have been uploaded yet.
                  </td>
                </tr>
              ) : (
                videos.map((video, index) => (
                  <tr key={video._id}>
                    <td>{index + 1}</td>
                    <td className="font-medium">
                      <div className="video-name-cell">
                        <FileVideo size={16} className="mr-2 text-muted" />
                        {video.videoName}
                      </div>
                    </td>
                    <td>{getResultBadge(video.result)}</td>
                    <td>{video.uploadedBy?.username || "Unknown"}</td>
                    <td>
                      <a href={`tel:${video.contactNumber}`} className="contact-link">
                        <Phone size={14} className="mr-1" />
                        {video.contactNumber}
                      </a>
                    </td>
                    <td className="text-sm text-muted">
                      {format(new Date(video.createdAt), "MMM d, yyyy HH:mm")}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button 
                          onClick={() => handleDelete(video._id)}
                          className="btn btn-sm btn-outline text-danger"
                          title="Delete Record"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
