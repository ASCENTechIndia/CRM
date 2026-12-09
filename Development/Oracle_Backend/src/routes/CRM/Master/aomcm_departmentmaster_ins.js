const express = require("express");
const router = express.Router();
const aomcm_departmentmaster_ins = require("../../../controllers/CRM/Master/aomcm_departmentmaster_ins");

router.post("/aomcm_departmentmaster_ins", aomcm_departmentmaster_ins);

module.exports = router;
