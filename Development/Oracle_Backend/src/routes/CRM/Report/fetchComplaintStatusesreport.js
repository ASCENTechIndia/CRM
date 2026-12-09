const express = require("express");
const router = express.Router();
const fetchComplaintStatusesreport = require("../../../controllers/CRM/Report/fetchComplaintStatuses_report");

router.get("/fetchComplaintStatusesreport", fetchComplaintStatusesreport);

module.exports = router;
