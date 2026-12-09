const express = require("express");
const router = express.Router();
const fetchComplaintAssignmentDetails = require("../../../controllers/CRM/Transaction/fetchComplaintAssignmentDetails");

router.get("/fetchComplaintAssignmentDetails", fetchComplaintAssignmentDetails);

module.exports = router;
