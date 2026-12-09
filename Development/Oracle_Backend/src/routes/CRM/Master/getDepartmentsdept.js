const express = require("express");
const router = express.Router();
const getDepartmentsdept = require("../../../controllers/CRM/Master/getDepartmentsdept");

router.get("/getDepartmentsdept", getDepartmentsdept);

module.exports = router;
