const express = require("express");
const router = express.Router();
const fetchDeptConfig = require("../../../controllers/CRM/Report/fetchDeptConfig");

router.get("/fetchDeptConfig", fetchDeptConfig);

module.exports = router;
