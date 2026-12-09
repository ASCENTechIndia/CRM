const express = require("express");
const router = express.Router();
const fetchDepartments = require("../../../controllers/CRM/Master/fetchDepartments");

router.get("/fetchDepartments", fetchDepartments);

module.exports = router;
