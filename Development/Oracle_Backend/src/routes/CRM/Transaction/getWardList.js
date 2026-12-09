const express = require("express");
const router = express.Router();
const getWardList = require("../../../controllers/CRM/Transaction/getWardList");

router.get("/getWardList", getWardList);

module.exports = router;
