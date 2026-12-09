const express = require("express");
const router = express.Router();
const multer = require("multer");
const  updateComplaintImage = require("../../../controllers/CRM/Transaction/updateComplaintImage_t");

// Multer setup for memory storage (file stored in memory as Buffer)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // max 50 MB
});

// Route to handle image upload
router.post("/updateComplaintImage_t", upload.single("imageFile"), updateComplaintImage);

module.exports = router;
