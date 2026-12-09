const express = require("express");
const router = express.Router();
const fetchComplaintDetails = require("../../../controllers/CRM/Transaction/fetchComplaintDetails");

router.get("/fetchComplaintDetails", fetchComplaintDetails);

module.exports = router;
