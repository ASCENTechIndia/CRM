const express = require("express");
const router = express.Router();
const aomcm_usercrm_ins = require("../../../controllers/CRM/Transaction/aomcm_usercrm_ins");

router.post("/aomcm_usercrm_ins", aomcm_usercrm_ins);

module.exports = router;
