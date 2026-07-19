import React from "react";
import api from "../api/axios";

export default function MaterialCard({ material }) {
  const handleDownload = async () => {
    try {
      const { data } = await api.patch(`/materials/${material._id}/download`);
      window.open(data.fileUrl, "_blank");
    } catch {
      window.open(material.fileUrl, "_blank");
    }
  };

  return (
    <article className="card">
      <div className="card-top">
        <span className={`tag tag-${material.type}`}>
          {material.type === "pyq" ? "PYQ" : "Notes"}
        </span>
        {material.year && <span className="tag tag-year">{material.year}</span>}
      </div>
      <h3>{material.title}</h3>
      <p className="card-subject">{material.subject}</p>
      <p className="card-meta">
        {material.course && <span>{material.course}</span>}
        {material.semester && <span> · Sem {material.semester}</span>}
      </p>
      {material.description && <p className="card-desc">{material.description}</p>}
      <div className="card-footer">
        <span className="uploader">by {material.uploadedBy?.name || "Unknown"}</span>
        <button className="btn-primary-sm" onClick={handleDownload}>Download PDF</button>
      </div>
    </article>
  );
}
