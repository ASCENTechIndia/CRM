const express = require("express");
const router = express.Router();
const fetchWardList = require("../../../controllers/CRM/Report/fetchWardList");

router.get("/fetchWardList", fetchWardList);

module.exports = router;
