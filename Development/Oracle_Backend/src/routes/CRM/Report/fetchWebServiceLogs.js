const express = require("express");
const router = express.Router();
const fetchWebServiceLogs = require("../../../controllers/CRM/Report/fetchWebServiceLogs");

router.get("/fetchWebServiceLogs", fetchWebServiceLogs);

module.exports = router;
