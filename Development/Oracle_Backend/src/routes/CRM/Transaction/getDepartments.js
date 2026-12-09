const express = require("express");
const router = express.Router();
const getDepartments = require("../../../controllers/CRM/Transaction/getDepartments");

router.get("/getDepartments", getDepartments);

module.exports = router;
