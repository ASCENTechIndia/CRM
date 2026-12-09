const express = require("express");
const router = express.Router();
const fetchWebServiceMethodNames = require("../../../controllers/CRM/Report/fetchWebServiceMethodNames");

router.get("/fetchWebServiceMethodNames", fetchWebServiceMethodNames);

module.exports = router;
