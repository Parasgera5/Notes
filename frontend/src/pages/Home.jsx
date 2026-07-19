import React, { useEffect, useState } from "react";
import api from "../api/axios";
import MaterialCard from "../components/MaterialCard";

export default function Home() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("");

  const fetchMaterials = async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get("/materials", { params });
      setMaterials(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (q) params.q = q;
    if (subject) params.subject = subject;
    if (type) params.type = type;
    fetchMaterials(params);
  };

  return (
    <div className="page">
      <section className="hero">
        <h1>Find notes &amp; previous year papers, fast.</h1>
        <p>Every upload here is checked by an admin before it goes live — no clutter, no junk PDFs.</p>
      </section>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search by title or keyword"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <input
          type="text"
          placeholder="Subject (e.g. Data Structures)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="notes">Notes</option>
          <option value="pyq">PYQ</option>
        </select>
        <button type="submit" className="btn-primary-sm">Search</button>
      </form>

      {loading ? (
        <p className="muted">Loading…</p>
      ) : materials.length === 0 ? (
        <p className="muted">No materials found. Try a different search, or be the first to upload one.</p>
      ) : (
        <div className="grid">
          {materials.map((m) => (
            <MaterialCard key={m._id} material={m} />
          ))}
        </div>
      )}
    </div>
  );
}
