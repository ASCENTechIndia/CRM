const express = require("express");
const router = express.Router();
const fetchComplaintStatusSummary = require("../../../controllers/CRM/Report/fetchComplaintStatusSummary");

router.get("/fetchComplaintStatusSummary", fetchComplaintStatusSummary);

module.exports = router;
