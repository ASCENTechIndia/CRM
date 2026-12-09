
const express = require("express");
const router = express.Router();
const fetchComplaintSubTypeStatusSummary = require("../../../controllers/CRM/Report/fetchComplaintSubTypeStatusSummary");

router.get("/fetchComplaintSubTypeStatusSummary", fetchComplaintSubTypeStatusSummary);

module.exports = router;
