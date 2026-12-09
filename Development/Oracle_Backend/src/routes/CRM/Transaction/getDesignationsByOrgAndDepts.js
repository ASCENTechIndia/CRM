const express = require("express");
const router = express.Router();

// Import the controller
const getDesignationsByOrgAndDepts = require("../../../controllers/CRM/Transaction/getDesignationsByOrgAndDepts.js");

// Define the route
router.get("/designationsByOrgAndDepts", getDesignationsByOrgAndDepts);

module.exports = router;

//http://localhost:5000/designationsByOrgAndDepts?orgId=5&deptIds=1,
//http://localhost:5000/designationsByOrgAndDepts?orgId=5&deptIds=1,7,24
