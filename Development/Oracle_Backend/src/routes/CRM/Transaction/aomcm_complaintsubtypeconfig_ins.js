const express = require("express");
const router = express.Router();
const aomcm_complaintsubtypeconfig_ins = require("../../../controllers/CRM/Transaction/aomcm_complaintsubtypeconfig_ins");

router.post("/aomcm_complaintsubtypeconfig_ins", aomcm_complaintsubtypeconfig_ins);

module.exports = router;
