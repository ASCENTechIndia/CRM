const express = require("express");
const router = express.Router();
const fetchComplaintDetails = require("../../../controllers/CRM/Report/fetchComplaintDetails");

router.get("/fetchComplaintDetails_r", fetchComplaintDetails);

module.exports = router;
