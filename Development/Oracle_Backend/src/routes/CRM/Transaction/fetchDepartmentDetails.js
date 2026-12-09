const express = require("express");
const router = express.Router();
const fetchDepartmentDetails = require("../../../controllers/CRM/Transaction/fetchDepartmentDetails");

router.get("/fetchDepartmentDetails", fetchDepartmentDetails);

module.exports = router;
