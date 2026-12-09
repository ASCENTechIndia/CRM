const express = require("express");
const router = express.Router();
const fetchDepartmentConfig = require("../../../controllers/CRM/Report/fetchDepartmentConfig");

router.get("/fetchDepartmentConfig", fetchDepartmentConfig);

module.exports = router;
