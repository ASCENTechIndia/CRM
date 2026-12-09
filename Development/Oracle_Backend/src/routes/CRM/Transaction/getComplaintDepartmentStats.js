


const express = require("express");
const router = express.Router();
const getComplaintDepartmentStats = require("../../../controllers/CRM/Transaction/getComplaintDepartmentStats");

router.get("/getComplaintDepartmentStats", getComplaintDepartmentStats);

module.exports = router;
