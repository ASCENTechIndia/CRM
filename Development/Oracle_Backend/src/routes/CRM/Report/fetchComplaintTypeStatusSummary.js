
const express = require("express");
const router = express.Router();
const fetchComplaintTypeStatusSummary = require("../../../controllers/CRM/Report/fetchComplaintTypeStatusSummary");

router.get("/fetchComplaintTypeStatusSummary", fetchComplaintTypeStatusSummary);

module.exports = router;
