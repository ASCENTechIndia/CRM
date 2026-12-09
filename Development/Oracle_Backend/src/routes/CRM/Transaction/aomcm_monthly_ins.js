const express = require("express");
const router = express.Router();
const aomcm_monthly_ins = require("../../../controllers/CRM/Transaction/aomcm_monthly_ins");

router.post("/aomcm_monthly_ins", aomcm_monthly_ins);

module.exports = router;
