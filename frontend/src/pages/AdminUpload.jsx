import { useState, useEffect } from "react";
import api from "../api/axios";

export default function AdminUpload() {
  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchDocs = async () => {
    try {
      const res = await api.get("/documents");
      setDocuments(res.data);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setMessage("");
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      await api.post("/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage(`"${file.name}" uploaded and indexed successfully.`);
      setFile(null);
      e.target.reset();
      fetchDocs();
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Document Upload</h1>
        <p className="page-subtitle">Upload PDF or TXT files to index them for semantic search</p>
      </div>

      <div className="card upload-card">
        <form onSubmit={handleUpload} className="upload-form">
          <div className="upload-zone" onClick={() => document.getElementById("file-input").click()}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="upload-icon">
              <path d="M24 8v24M14 18l10-10 10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 36h32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            <p className="upload-text">
              {file ? file.name : "Click to select a file"}
            </p>
            <p className="upload-hint">Supports .pdf and .txt files</p>
            <input
              id="file-input"
              type="file"
              accept=".pdf,.txt"
              style={{ display: "none" }}
              onChange={(e) => setFile(e.target.files[0])}
            />
          </div>

          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <button
            id="upload-submit"
            type="submit"
            className="btn btn-primary"
            disabled={!file || uploading}
          >
            {uploading ? <span className="spinner" /> : "Upload & Index"}
          </button>
        </form>
      </div>

      <div className="section-header">
        <h2 className="section-title">Indexed Documents ({documents.length})</h2>
      </div>

      <div className="card">
        {documents.length === 0 ? (
          <p className="empty-state">No documents uploaded yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Filename</th>
                <th>Type</th>
                <th>Uploaded At</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td className="mono">{doc.id}</td>
                  <td>{doc.filename}</td>
                  <td><span className="badge badge-type">{doc.file_type.toUpperCase()}</span></td>
                  <td className="muted">{new Date(doc.uploaded_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
