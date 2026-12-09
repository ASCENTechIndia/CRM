const express = require('express');
const router = express.Router();
const multer = require('multer');
const updateComplaintDoc = require('../../../controllers/CRM/Transaction/updateComplaintDoc');

// Multer setup
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB max
});

// Use multer middleware only in route
router.post('/updateComplaintDoc', upload.single('docFile'), updateComplaintDoc);

module.exports = router;
