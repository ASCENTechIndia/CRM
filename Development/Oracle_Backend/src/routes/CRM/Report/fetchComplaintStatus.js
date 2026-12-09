const express = require("express");
const router = express.Router();
const fetchComplaintStatus = require("../../../controllers/CRM/Report/fetchComplaintStatus");

router.get("/fetchComplaintStatus", fetchComplaintStatus);

module.exports = router;
