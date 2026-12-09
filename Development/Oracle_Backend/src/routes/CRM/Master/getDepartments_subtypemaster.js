const express = require("express");
const router = express.Router();
const getDepartments_subtypemaster = require("../../../controllers/CRM/Master/getDepartments_subtypemaster");

router.get("/getDepartments_subtypemaster", getDepartments_subtypemaster);

module.exports = router;
