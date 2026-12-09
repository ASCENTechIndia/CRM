const express = require("express");
const router = express.Router();
const aomcm_usercrmdeptConfig_ins = require("../../../controllers/CRM/Master/aomcm_usercrmdeptConfig_ins");

router.post("/aomcm_usercrmdeptConfig_ins", aomcm_usercrmdeptConfig_ins);

module.exports = router;
