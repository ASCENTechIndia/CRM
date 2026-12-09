const express = require("express");
const router = express.Router();
const aomcm_complprabhag_updt_ins = require("../../../controllers/CRM/Transaction/aomcm_complprabhag_updt_ins");

router.post("/aomcm_complprabhag_updt_ins", aomcm_complprabhag_updt_ins);

module.exports = router;
