

const express = require("express");
const router = express.Router();
const getComplaintReport = require("../../../controllers/CRM/Transaction/getComplaintReport");

router.get("/getComplaintReport_t", getComplaintReport);

module.exports = router;
