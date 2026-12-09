
const express = require("express");
const router = express.Router();
const aomcm_mobapkup_ins = require("../../../controllers/CRM/Transaction/aomcm_mobapkup_ins");

router.post("/aomcm_mobapkup_ins", aomcm_mobapkup_ins);

module.exports = router;
