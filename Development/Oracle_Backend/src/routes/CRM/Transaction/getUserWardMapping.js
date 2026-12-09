

const express = require("express");
const router = express.Router();
const getUserWardMapping = require("../../../controllers/CRM/Transaction/getUserWardMapping");

router.get("/getUserWardMapping", getUserWardMapping);

module.exports = router;
