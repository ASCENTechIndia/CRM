const express = require("express");
const router = express.Router();
const fetchComplaintSubTypes_t = require("../../../controllers/CRM/Transaction/fetchComplaintSubTypes_t");

router.get("/fetchComplaintSubTypes_t", fetchComplaintSubTypes_t);

module.exports = router;
