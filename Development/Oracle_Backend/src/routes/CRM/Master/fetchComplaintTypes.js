const express = require("express");
const router = express.Router();
const fetchComplaintTypes = require("../../../controllers/CRM/Master/fetchComplaintTypes");

router.get("/fetchComplaintTypes", fetchComplaintTypes);

module.exports = router;
