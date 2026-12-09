const express = require("express");
const router = express.Router();
const fetchMonthlyComplaintSummary = require("../../../controllers/CRM/Report/fetchMonthlyComplaintSummary");

router.get("/fetchMonthlyComplaintSummary", fetchMonthlyComplaintSummary);

module.exports = router;
