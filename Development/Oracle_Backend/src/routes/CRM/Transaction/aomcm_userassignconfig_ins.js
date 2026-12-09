

const express = require("express");
const router = express.Router();
const aomcm_userassignconfig_ins = require("../../../controllers/CRM/Transaction/aomcm_userassignconfig_ins");

router.post("/aomcm_userassignconfig_ins", aomcm_userassignconfig_ins);

module.exports = router;
