const express = require("express");
const router = express.Router();
const fetchComplaintTypes = require("../../../controllers/CRM/Report/fetchComplaintTypes");

router.get("/fetchComplaintTypes_reports", fetchComplaintTypes);

module.exports = router;
