const express = require("express");
const router = express.Router();
const getActivityTypes = require("../../../controllers/CRM/Transaction/getActivityTypes");

router.get("/getActivityTypes", getActivityTypes);

module.exports = router;
