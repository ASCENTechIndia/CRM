


const express = require("express");
const router = express.Router();
const getUserListByDepartment = require("../../../controllers/CRM/Transaction/getUserListByDepartment");

router.get("/getUserListByDepartment", getUserListByDepartment);

module.exports = router;
