 const express = require("express");
const router = express.Router();
const aomcm_complaintmascom_ins = require("../../../controllers/CRM/Transaction/aomcm_complaintmascom_ins");

router.post("/aomcm_complaintmascom_ins", aomcm_complaintmascom_ins);

module.exports = router;
