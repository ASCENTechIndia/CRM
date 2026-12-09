const express = require("express");
const router = express.Router();
const multer = require("multer");
const updateComplaintStatusImage = require("../../../controllers/CRM/Transaction/updateComplaintStatusImage");

// Configure multer for in-memory storage (no file saved on disk)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB limit
});

// Route to handle image upload
router.post("/updateComplaintStatusImage", upload.single("file"), updateComplaintStatusImage);

module.exports = router;
