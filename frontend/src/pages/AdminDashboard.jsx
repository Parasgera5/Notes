import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminDashboard() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    setLoading(true);
    const { data } = await api.get("/materials/pending");
    setMaterials(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const approve = async (id) => {
    await api.patch(`/materials/${id}/approve`);
    setMaterials((prev) => prev.filter((m) => m._id !== id));
  };

  const reject = async (id) => {
    const reason = window.prompt("Reason for rejection (shown to student):", "Low quality scan");
    if (reason === null) return;
    await api.patch(`/materials/${id}/reject`, { reason });
    setMaterials((prev) => prev.filter((m) => m._id !== id));
  };

  if (loading) return <div className="page"><p className="muted">Loading…</p></div>;

  return (
    <div className="page">
      <h2>Review queue</h2>
      {materials.length === 0 ? (
        <p className="muted">Nothing pending — you're all caught up.</p>
      ) : (
        <div className="grid">
          {materials.map((m) => (
            <article className="card" key={m._id}>
              <div className="card-top">
                <span className={`tag tag-${m.type}`}>{m.type === "pyq" ? "PYQ" : "Notes"}</span>
              </div>
              <h3>{m.title}</h3>
              <p className="card-subject">{m.subject}</p>
              <p className="card-meta">
                {m.course && <span>{m.course}</span>}
                {m.semester && <span> · Sem {m.semester}</span>}
                {m.year && <span> · {m.year}</span>}
              </p>
              <p className="uploader">Uploaded by {m.uploadedBy?.name} ({m.uploadedBy?.email})</p>
              <a href={m.fileUrl} target="_blank" rel="noreferrer" className="btn-ghost">Preview PDF</a>
              <div className="card-footer">
                <button className="btn-primary-sm" onClick={() => approve(m._id)}>Approve</button>
                <button className="btn-danger-sm" onClick={() => reject(m._id)}>Reject</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
