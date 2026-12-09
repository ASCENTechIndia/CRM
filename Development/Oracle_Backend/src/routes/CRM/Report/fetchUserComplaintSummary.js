const express = require("express");
const router = express.Router();
const fetchUserComplaintSummary = require("../../../controllers/CRM/Report/fetchUserComplaintSummary");

router.get("/fetchUserComplaintSummary", fetchUserComplaintSummary);

module.exports = router;
