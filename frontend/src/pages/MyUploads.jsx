import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function MyUploads() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/materials/mine").then(({ data }) => setMaterials(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><p className="muted">Loading…</p></div>;

  return (
    <div className="page">
      <h2>My uploads</h2>
      {materials.length === 0 ? (
        <p className="muted">You haven't uploaded anything yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Title</th><th>Subject</th><th>Type</th><th>Status</th><th>Note</th></tr>
          </thead>
          <tbody>
            {materials.map((m) => (
              <tr key={m._id}>
                <td>{m.title}</td>
                <td>{m.subject}</td>
                <td>{m.type === "pyq" ? "PYQ" : "Notes"}</td>
                <td><span className={`status status-${m.status}`}>{m.status}</span></td>
                <td>{m.status === "rejected" ? m.rejectionReason : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
