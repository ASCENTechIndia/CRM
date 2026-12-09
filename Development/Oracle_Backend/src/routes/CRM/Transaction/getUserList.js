

const express = require("express");
const router = express.Router();
const getUserList = require("../../../controllers/CRM/Transaction/getUserList");

router.get("/getUserList_t", getUserList);

module.exports = router;
