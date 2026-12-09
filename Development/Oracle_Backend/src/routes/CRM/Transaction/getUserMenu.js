
const express = require("express");
const router = express.Router();
const getUserMenu = require("../../../controllers/CRM/Transaction/getUserMenu");

router.get("/getUserMenu", getUserMenu);

module.exports = router;
