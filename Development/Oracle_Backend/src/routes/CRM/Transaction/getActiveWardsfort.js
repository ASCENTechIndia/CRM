const express = require("express");
const router = express.Router();
const getActiveWardsfort = require("../../../controllers/CRM/Transaction/getActiveWardsfort");

router.get("/getActiveWardsfort", getActiveWardsfort);

module.exports = router;
