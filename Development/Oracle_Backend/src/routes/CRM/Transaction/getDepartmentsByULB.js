const express = require("express");
const router = express.Router();
const getDepartmentsByULB = require("../../../controllers/CRM/Transaction/getDepartmentsByULB");

router.get("/getDepartmentsByULB_t", getDepartmentsByULB);

module.exports = router;
