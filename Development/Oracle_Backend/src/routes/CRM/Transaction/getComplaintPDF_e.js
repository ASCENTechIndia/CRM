

const express = require("express");
const router = express.Router();
const getComplaintPDF_e = require("../../../controllers/CRM/Transaction/getComplaintPDF_e");

router.get("/getComplaintPDF_e", getComplaintPDF_e);

module.exports = router;
