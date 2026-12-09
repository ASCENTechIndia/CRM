const express = require("express");
const router = express.Router();
const fetchComplaintSubtypeConfig = require("../../../controllers/CRM/Transaction/fetchComplaintSubtypeConfig");

router.get("/fetchComplaintSubtypeConfig", fetchComplaintSubtypeConfig);

module.exports = router;
