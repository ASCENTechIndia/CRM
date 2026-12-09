const express = require("express");
const router = express.Router();
const updateComplaintPDF = require("../../../controllers/CRM/Transaction/updateComplaintPDF");

router.post("/updateComplaintPDF", updateComplaintPDF);

module.exports = router;
