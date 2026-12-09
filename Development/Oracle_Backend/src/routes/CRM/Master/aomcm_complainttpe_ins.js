const express = require("express");
const router = express.Router();
const aomcm_complainttpe_ins = require("../../../controllers/CRM/Master/aomcm_complainttpe_ins");

router.post("/aomcm_complainttpe_ins", aomcm_complainttpe_ins);

module.exports = router;
