const express = require("express");
const router = express.Router();
const fetchFilteredDepartments = require("../../../controllers/CRM/Report/fetchFilteredDepartments");

router.get("/fetchFilteredDepartments", fetchFilteredDepartments);

module.exports = router;
