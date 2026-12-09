const express = require("express");
const router = express.Router();
const getUserDeptDetails = require("../../../controllers/CRM/Master/getUserDeptDetails");

router.get("/getUserDeptDetails", getUserDeptDetails);

module.exports = router;
