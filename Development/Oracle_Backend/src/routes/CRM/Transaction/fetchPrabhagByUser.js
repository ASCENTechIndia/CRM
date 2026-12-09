const express = require("express");
const router = express.Router();
const fetchPrabhagByUser = require("../../../controllers/CRM/Transaction/fetchPrabhagByUser");

router.get("/fetchPrabhagByUser", fetchPrabhagByUser);

module.exports = router;
