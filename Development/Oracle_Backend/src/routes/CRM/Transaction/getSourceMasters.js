const express = require("express");
const router = express.Router();
const getSourceMasters = require("../../../controllers/CRM/Transaction/getSourceMasters");

router.get("/getSourceMasters", getSourceMasters);

module.exports = router;
