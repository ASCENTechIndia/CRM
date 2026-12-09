


const express = require("express");
const router = express.Router();
const getPrabhagList = require("../../../controllers/CRM/Transaction/getPrabhagList");

router.get("/getPrabhagList", getPrabhagList);

module.exports = router;
