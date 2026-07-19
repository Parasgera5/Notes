const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["notes", "pyq"], required: true },
    subject: { type: String, required: true, trim: true, index: true },
    // Alternate names/abbreviations for the subject, e.g. ["DSA", "Data Structures and Algorithms"]
    // so a search for either finds the same material.
    tags: { type: [String], default: [] },
    course: { type: String, trim: true }, // e.g. B.Tech CSE
    semester: { type: Number },
    year: { type: Number }, // exam year, mainly for pyq
    description: { type: String, trim: true },

    fileUrl: { type: String, required: true },
    filePublicId: { type: String, required: true }, // cloudinary public_id, used to delete later
    fileName: { type: String },

    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    rejectionReason: { type: String },

    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// text index to support keyword search across subject/title
materialSchema.index({ title: "text", subject: "text", course: "text", tags: "text" });

module.exports = mongoose.model("Material", materialSchema);
