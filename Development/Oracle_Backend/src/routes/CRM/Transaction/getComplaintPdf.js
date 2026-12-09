const express = require("express");
const router = express.Router();
const getComplaintPdf = require("../../../controllers/CRM/Transaction/getComplaintPdf");

router.get("/getComplaintPdf", getComplaintPdf);

module.exports = router;
