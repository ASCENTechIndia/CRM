

const express = require("express");
const router = express.Router();
const getComplaintPdf_t = require("../../../controllers/CRM/Transaction/getComplaintPdf_t");

router.get("/getComplaintPdf_t", getComplaintPdf_t);

module.exports = router;
