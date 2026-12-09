
const express = require("express");
const router = express.Router();
const aomcm_complainttypeconfig_ins = require("../../../controllers/CRM/Transaction/aomcm_complainttypeconfig_ins");

router.post("/aomcm_complainttypeconfig_ins", aomcm_complainttypeconfig_ins);

module.exports = router;
