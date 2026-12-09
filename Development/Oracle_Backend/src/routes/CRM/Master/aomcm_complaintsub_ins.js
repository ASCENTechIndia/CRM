const express = require("express");
const router = express.Router();
const aomcm_complaintsub_ins = require("../../../controllers/CRM/Master/aomcm_complaintsub_ins");

router.post("/aomcm_complaintsub_ins", aomcm_complaintsub_ins);

module.exports = router;
