const express = require("express");
const router = express.Router();
const getLatestServiceStatus = require("../../../controllers/CRM/Transaction/getLatestServiceStatus");

router.get("/getLatestServiceStatus", getLatestServiceStatus);

module.exports = router;
