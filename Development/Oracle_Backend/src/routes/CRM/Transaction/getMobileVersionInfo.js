const express = require("express");
const router = express.Router();
const getMobileVersionInfo = require("../../../controllers/CRM/Transaction/getMobileVersionInfo");

router.get("/getMobileVersionInfo", getMobileVersionInfo);

module.exports = router;
