
const express = require("express");
const router = express.Router();
const getDepartmentList_t = require("../../../controllers/CRM/Transaction/getDepartmentList_t");

router.get("/getDepartmentList_t", getDepartmentList_t);

module.exports = router;
