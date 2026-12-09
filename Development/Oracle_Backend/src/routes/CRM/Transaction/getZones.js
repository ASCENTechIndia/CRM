const express = require("express");
const router = express.Router();
const getZones = require("../../../controllers/CRM/Transaction/getZones");

router.get("/getZones", getZones);

module.exports = router;
