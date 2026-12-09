const express = require("express");
const router = express.Router();
const fetchWardDetailsreports = require("../../../controllers/CRM/Report/fetchWardDetailsreports");

router.get("/fetchWardDetailsreports", fetchWardDetailsreports);

module.exports = router;
