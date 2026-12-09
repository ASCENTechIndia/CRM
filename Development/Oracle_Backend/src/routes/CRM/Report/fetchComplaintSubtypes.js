const express = require("express");
const router = express.Router();
const fetchComplaintSubtypes = require("../../../controllers/CRM/Report/fetchComplaintSubtypes");

router.get("/fetchComplaintSubtypes_reports", fetchComplaintSubtypes);

module.exports = router;
