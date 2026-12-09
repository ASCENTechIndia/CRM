const express = require("express");
const router = express.Router();
const fetchClosedComplaintDetails = require("../../../controllers/CRM/Report/fetchClosedComplaintDetails");

router.get("/fetchClosedComplaintDetails", fetchClosedComplaintDetails);

module.exports = router;
