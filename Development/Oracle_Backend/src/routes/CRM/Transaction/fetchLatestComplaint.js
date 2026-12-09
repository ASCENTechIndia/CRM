const express = require("express");
const router = express.Router();
const fetchLatestComplaint = require("../../../controllers/CRM/Transaction/fetchLatestComplaint");

router.get("/fetchLatestComplaint", fetchLatestComplaint);

module.exports = router;
