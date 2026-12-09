const express = require("express");
const router = express.Router();
const fetchComplaintSubtypesreport = require("../../../controllers/CRM/Report/fetchComplaintSubtypesreport");

router.get("/fetchComplaintSubtypesreport", fetchComplaintSubtypesreport);

module.exports = router;
