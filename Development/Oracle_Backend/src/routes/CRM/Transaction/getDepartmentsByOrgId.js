
const express = require("express");
const router = express.Router();
const getDepartmentsByOrgId = require("../../../controllers/CRM/Transaction/getDepartmentsByOrgId");

router.get("/getDepartmentsByOrgId", getDepartmentsByOrgId);

module.exports = router;
