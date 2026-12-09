const express = require("express");
const router = express.Router();
const fetchWards = require("../../../controllers/CRM/Report/fetchWards");

router.get("/fetchWards", fetchWards);

module.exports = router;
