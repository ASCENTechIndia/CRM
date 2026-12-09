const express = require("express");
const router = express.Router();
const fetchSourceMaster = require("../../../controllers/CRM/Master/fetchSourceMaster");

router.get("/fetchSourceMaster", fetchSourceMaster);

module.exports = router;
