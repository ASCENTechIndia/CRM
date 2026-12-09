




const express = require("express");
const router = express.Router();
const getDepartmentComplaintStatus = require("../../../controllers/CRM/Transaction/getDepartmentComplaintStatus");

router.get("/getDepartmentComplaintStatus", getDepartmentComplaintStatus);

module.exports = router;
