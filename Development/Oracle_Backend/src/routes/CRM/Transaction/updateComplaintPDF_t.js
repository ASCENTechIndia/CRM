

const express = require("express");
const router = express.Router();
const multer = require('multer');
const  updateComplaintPDF  = require("../../../controllers/CRM/Transaction/updateComplaintPDF_t");

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 } // 50 MB max
});

// Route to handle PDF upload
router.post('/updateComplaintPDF_t', upload.single('pdfFile'), updateComplaintPDF);

module.exports = router;