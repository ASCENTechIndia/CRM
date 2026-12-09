const express = require("express");
const router = express.Router();
const fetchDepartmentComplaintData = require("../../controllers/Admin/fetchDepartmentComplaintData");

router.get("/fetchDepartmentComplaintData", fetchDepartmentComplaintData);

module.exports = router;
