const express = require("express");
const { protect, adminOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  uploadMaterial,
  getMaterials,
  getMyMaterials,
  getPendingMaterials,
  approveMaterial,
  rejectMaterial,
  deleteMaterial,
  trackDownload,
} = require("../controllers/materialController");

const router = express.Router();

// Public: search/browse approved notes & pyqs
router.get("/", getMaterials);

// Student: upload a new note/pyq (goes in as "pending")
router.post("/upload", protect, upload.single("file"), uploadMaterial);

// Student: see status of their own uploads
router.get("/mine", protect, getMyMaterials);

// Admin: review queue
router.get("/pending", protect, adminOnly, getPendingMaterials);
router.patch("/:id/approve", protect, adminOnly, approveMaterial);
router.patch("/:id/reject", protect, adminOnly, rejectMaterial);

// Owner or admin: delete
router.delete("/:id", protect, deleteMaterial);

// Public: log a download click
router.patch("/:id/download", trackDownload);

module.exports = router;
