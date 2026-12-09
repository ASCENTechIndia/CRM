 const express = require("express");
const router = express.Router();
const aoup_useraccess_ins = require("../../../controllers/CRM/Transaction/aoup_useraccess_ins");

router.post("/aoup_useraccess_ins", aoup_useraccess_ins);

module.exports = router;
