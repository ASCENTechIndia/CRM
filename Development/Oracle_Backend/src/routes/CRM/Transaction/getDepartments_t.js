

const express = require("express");
const router = express.Router();
const getDepartments_t = require("../../../controllers/CRM/Transaction/getDepartments_t");

router.get("/getDepartments_t", getDepartments_t);

module.exports = router;
