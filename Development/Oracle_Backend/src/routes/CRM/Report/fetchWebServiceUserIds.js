const express = require("express");
const router = express.Router();
const fetchWebServiceUserIds = require("../../../controllers/CRM/Report/fetchWebServiceUserIds");

router.get("/fetchWebServiceUserIds", fetchWebServiceUserIds);

module.exports = router;
