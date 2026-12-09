const express = require("express");
const router = express.Router();
const test = require("../../../controllers/CRM/Master/test");

router.get("/test", test);

module.exports = router;
