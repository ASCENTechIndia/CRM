const express = require("express");
const router = express.Router();
const getComplaintStatusLog = require("../../../controllers/CRM/Transaction/getComplaintStatusLog");

router.get("/getComplaintStatusLog", getComplaintStatusLog);

module.exports = router;
