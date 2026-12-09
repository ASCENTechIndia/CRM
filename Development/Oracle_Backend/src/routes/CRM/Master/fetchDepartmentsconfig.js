const express = require("express");
const router = express.Router();
const fetchDepartmentsconfig = require("../../../controllers/CRM/Master/fetchDepartmentsconfig");

router.get("/fetchDepartmentsconfig", fetchDepartmentsconfig);

module.exports = router;
