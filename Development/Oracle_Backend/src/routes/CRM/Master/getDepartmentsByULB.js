const express = require("express");
const router = express.Router();
const getDepartmentsByULB = require("../../../controllers/CRM/Master/getDepartmentsByULB");

router.get("/getDepartmentsByULB", getDepartmentsByULB);

module.exports = router;
