 const express = require("express");
const router = express.Router();
const aomcm_complaintdet_ins = require("../../../controllers/CRM/Transaction/aomcm_complaintdet_ins");

router.post("/aomcm_complaintdet_ins", aomcm_complaintdet_ins);

module.exports = router;
