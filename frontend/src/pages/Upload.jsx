import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Upload() {
  const [form, setForm] = useState({
    title: "",
    type: "notes",
    subject: "",
    tags: "",
    course: "",
    semester: "",
    year: "",
    description: "",
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!file) {
      setError("Please attach a PDF file");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    formData.append("file", file);

    setSubmitting(true);
    try {
      await api.post("/materials/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess("Uploaded! It's now pending admin review before it appears publicly.");
      setTimeout(() => navigate("/my-uploads"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page narrow">
      <h2>Upload notes or a PYQ</h2>
      <p className="muted">Your upload will be reviewed by an admin before it's visible to other students.</p>
      <form className="form-card" onSubmit={handleSubmit}>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <label>Title</label>
        <input name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Unit 3 - Trees & Graphs" />

        <label>Type</label>
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="notes">Notes</option>
          <option value="pyq">Previous Year Paper</option>
        </select>

        <label>Subject</label>
        <input name="subject" value={form.subject} onChange={handleChange} required placeholder="e.g. Data Structures" />

        <label>Also known as (optional)</label>
        <input
          name="tags"
          value={form.tags}
          onChange={handleChange}
          placeholder="e.g. DSA, Data Structures and Algorithms"
        />
        <p className="hint">
          Comma-separated alternate names/abbreviations. Helps people find this even if
          they search a different name than the one you typed above.
        </p>

        <label>Course / Branch (optional)</label>
        <input name="course" value={form.course} onChange={handleChange} placeholder="e.g. B.Tech CSE" />

        <div className="two-col">
          <div>
            <label>Semester (optional)</label>
            <input name="semester" type="number" min="1" max="12" value={form.semester} onChange={handleChange} />
          </div>
          <div>
            <label>Year {form.type === "pyq" && "(exam year)"}</label>
            <input name="year" type="number" value={form.year} onChange={handleChange} />
          </div>
        </div>

        <label>Description (optional)</label>
        <textarea name="description" value={form.description} onChange={handleChange} rows={3} />

        <label>PDF file (max 15MB)</label>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} required />

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Uploading…" : "Submit for review"}
        </button>
      </form>
    </div>
  );
}
