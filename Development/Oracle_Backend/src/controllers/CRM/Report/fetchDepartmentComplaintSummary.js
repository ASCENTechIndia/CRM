const express = require("express");
const router = express.Router();
const fetchDepartmentComplaintSummary = require("../../../controllers/CRM/Report/fetchDepartmentComplaintSummary");

router.get("/fetchDepartmentComplaintSummary", fetchDepartmentComplaintSummary);

module.exports = router;
