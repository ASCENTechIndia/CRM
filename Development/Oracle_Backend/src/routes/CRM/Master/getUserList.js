const express = require("express");
const router = express.Router();
const getUserList = require("../../../controllers/CRM/Master/getUserList");

router.get("/getUserList", getUserList);

module.exports = router;
