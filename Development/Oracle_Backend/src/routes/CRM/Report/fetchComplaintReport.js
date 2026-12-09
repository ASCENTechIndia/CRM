const express = require("express");
const router = express.Router();
const fetchComplaintReport = require("../../../controllers/CRM/Report/fetchComplaintReport");

router.post("/fetchComplaintReport", fetchComplaintReport);

module.exports = router;