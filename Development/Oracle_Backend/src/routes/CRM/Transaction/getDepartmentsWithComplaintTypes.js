
const express = require("express");
const router = express.Router();
const getDepartmentsWithComplaintTypes = require("../../../controllers/CRM/Transaction/getDepartmentsWithComplaintTypes");

router.get("/getDepartmentsWithComplaintTypes", getDepartmentsWithComplaintTypes);

module.exports = router;
