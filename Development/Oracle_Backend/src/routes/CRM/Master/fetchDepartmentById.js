const express = require("express");
const router = express.Router();
const fetchDepartmentById = require("../../../controllers/CRM/Master/fetchDepartmentById");

router.get("/fetchDepartmentById", fetchDepartmentById);

module.exports = router;
