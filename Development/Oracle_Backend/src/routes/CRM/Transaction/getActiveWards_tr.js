
const express = require("express");
const router = express.Router();
const getActiveWards_tr = require("../../../controllers/CRM/Transaction/getActiveWards_tr");

router.get("/getActiveWards_tr", getActiveWards_tr);

module.exports = router;
