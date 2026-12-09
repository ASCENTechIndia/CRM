
const express = require("express");
const router = express.Router();
const getUsersByUlbAndDept = require("../../../controllers/CRM/Transaction/getUsersByUlbAndDept");

router.get("/getUsersByUlbAndDept", getUsersByUlbAndDept);

module.exports = router;
