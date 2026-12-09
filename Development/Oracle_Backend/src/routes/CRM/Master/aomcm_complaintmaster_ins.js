const express = require("express");
const router = express.Router();
const aomcm_complaintmaster_ins = require("../../../controllers/CRM/Master/aomcm_complaintmaster_ins");

router.post("/aomcm_complaintmaster_ins", aomcm_complaintmaster_ins);

module.exports = router;
