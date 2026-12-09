const express = require("express");
const router = express.Router();
const aomcm_complaintauth_ins = require("../../../controllers/CRM/Transaction/aomcm_complaintauth_ins");

router.post("/aomcm_complaintauth_ins", aomcm_complaintauth_ins);

module.exports = router;
