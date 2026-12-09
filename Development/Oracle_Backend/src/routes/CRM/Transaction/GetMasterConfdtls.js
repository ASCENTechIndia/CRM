const express = require("express");
const router = express.Router();
const GetMasterConfdtls = require("../../../controllers/CRM/Transaction/GetMasterConfdtls");

router.get("/GetMasterConfdtls", GetMasterConfdtls);

module.exports = router;
