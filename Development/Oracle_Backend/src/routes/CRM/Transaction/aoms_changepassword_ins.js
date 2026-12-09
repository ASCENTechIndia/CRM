
const express = require("express");
const router = express.Router();
const aoms_changepassword_ins = require("../../../controllers/CRM/Transaction/aoms_changepassword_ins");

router.post("/aoms_changepassword_ins", aoms_changepassword_ins);

module.exports = router;
