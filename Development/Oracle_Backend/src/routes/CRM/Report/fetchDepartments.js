const express = require("express");
const router = express.Router();
const fetchDepartments = require("../../../controllers/CRM/Report/fetchDepartments");

router.get("/fetchDepartments", fetchDepartments);

module.exports = router;
