const express = require("express");
const router = express.Router();
const fetchWardDetails = require("../../../controllers/CRM/Report/fetchWardDetails");

router.get("/fetchWardDetails", fetchWardDetails);

module.exports = router;
