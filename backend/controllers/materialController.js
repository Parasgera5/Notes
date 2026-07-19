const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary");
const Material = require("../models/Material");
const { expandTerm } = require("../utils/subjectSynonyms");

// Helper: pushes a buffer to Cloudinary as a raw PDF resource
const streamUpload = (buffer, filename) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw", // PDFs are non-image, so "raw"
        folder: "notes-app",
        public_id: `${Date.now()}-${filename.replace(/\.[^/.]+$/, "")}`,
        format: "pdf",
      },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

// @route POST /api/materials/upload  (student, protected)
const uploadMaterial = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "PDF file is required" });
    }

    const { title, type, subject, course, semester, year, description, tags } = req.body;
    if (!title || !type || !subject) {
      return res.status(400).json({ message: "title, type and subject are required" });
    }

    // tags arrives as a comma-separated string from the form, e.g. "DSA, Data Structures"
    const tagList = tags
      ? tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

    const result = await streamUpload(req.file.buffer, req.file.originalname);

    const material = await Material.create({
      title,
      type,
      subject,
      tags: tagList,
      course,
      semester,
      year,
      description,
      fileUrl: result.secure_url,
      filePublicId: result.public_id,
      fileName: req.file.originalname,
      uploadedBy: req.user._id,
      status: "pending", // always starts pending until admin approves
    });

    res.status(201).json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/materials  (public — only approved, searchable/filterable)
// Query params: q (keyword), subject, type, semester, course, year
const getMaterials = async (req, res) => {
  try {
    const { q, subject, type, semester, course, year } = req.query;

    const filter = { status: "approved" };

    if (subject) {
      // Expand "DSA" <-> "Data Structures and Algorithms" style abbreviations,
      // then match if ANY variant appears in either the subject or tags field.
      const variants = expandTerm(subject);
      filter.$or = variants.flatMap((v) => [
        { subject: { $regex: v, $options: "i" } },
        { tags: { $regex: v, $options: "i" } },
      ]);
    }

    if (type) filter.type = type;
    if (semester) filter.semester = semester;
    if (course) filter.course = { $regex: course, $options: "i" };
    if (year) filter.year = year;

    if (q) {
      // Same idea for the free-text keyword box: widen it with known synonyms
      // and OR it in alongside a title/subject/tags scan.
      const variants = expandTerm(q);
      const keywordOr = variants.flatMap((v) => [
        { title: { $regex: v, $options: "i" } },
        { subject: { $regex: v, $options: "i" } },
        { tags: { $regex: v, $options: "i" } },
      ]);
      filter.$and = [{ $or: keywordOr }];
    }

    const materials = await Material.find(filter)
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 });

    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/materials/mine  (protected — student's own uploads + their status)
const getMyMaterials = async (req, res) => {
  try {
    const materials = await Material.find({ uploadedBy: req.user._id }).sort({ createdAt: -1 });
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/materials/pending  (admin only)
const getPendingMaterials = async (req, res) => {
  try {
    const materials = await Material.find({ status: "pending" })
      .populate("uploadedBy", "name email")
      .sort({ createdAt: 1 });
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PATCH /api/materials/:id/approve  (admin only)
const approveMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: "Material not found" });

    material.status = "approved";
    material.reviewedBy = req.user._id;
    material.rejectionReason = undefined;
    await material.save();

    res.json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PATCH /api/materials/:id/reject  (admin only)
const rejectMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: "Material not found" });

    material.status = "rejected";
    material.reviewedBy = req.user._id;
    material.rejectionReason = req.body.reason || "Did not meet platform guidelines";
    await material.save();

    res.json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route DELETE /api/materials/:id  (admin, or the student who owns it)
const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: "Material not found" });

    const isOwner = material.uploadedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this material" });
    }

    await cloudinary.uploader.destroy(material.filePublicId, { resource_type: "raw" });
    await material.deleteOne();

    res.json({ message: "Material deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PATCH /api/materials/:id/download  (public — increments download counter)
const trackDownload = async (req, res) => {
  try {
    const material = await Material.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    if (!material) return res.status(404).json({ message: "Material not found" });
    res.json({ fileUrl: material.fileUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  uploadMaterial,
  getMaterials,
  getMyMaterials,
  getPendingMaterials,
  approveMaterial,
  rejectMaterial,
  deleteMaterial,
  trackDownload,
};
