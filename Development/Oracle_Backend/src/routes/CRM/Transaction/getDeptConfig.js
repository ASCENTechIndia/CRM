const express = require("express");
const router = express.Router();
const getDeptConfig = require("../../../controllers/CRM/Transaction/getDeptConfig");

router.get("/getDeptConfig", getDeptConfig);

module.exports = router;
