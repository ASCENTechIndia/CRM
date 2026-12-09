const express = require("express");
const router = express.Router();
const fetchComplaintSummary = require("../../../controllers/CRM/Report/fetchComplaintSummary");

router.get("/fetchComplaintSummary", fetchComplaintSummary);

module.exports = router;
