const express = require("express");
const router = express.Router();
const fetchComplaintSubTypes = require("../../../controllers/CRM/Master/fetchComplaintSubTypes");

router.get("/fetchComplaintSubTypes", fetchComplaintSubTypes);

module.exports = router;
