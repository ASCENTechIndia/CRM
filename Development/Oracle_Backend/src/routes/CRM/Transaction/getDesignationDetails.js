const express = require("express");
const router = express.Router();
const getDesignationDetails = require("../../../controllers/CRM/Transaction/getDesignationDetails");

router.get("/designations", getDesignationDetails);

module.exports = router;

//http://localhost:5000/designations?orgId=5&deptId=7
