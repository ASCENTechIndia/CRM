const express = require("express");
const router = express.Router();
const fetchLatestComplaintStatus = require("../../../controllers/CRM/Transaction/fetchLatestComplaintStatus");

router.get("/fetchLatestComplaintStatus", fetchLatestComplaintStatus);

module.exports = router;
