const express = require("express");
const router = express.Router();
const getActiveWards = require("../../../controllers/CRM/Transaction/getActiveWards");

router.get("/getActiveWards", getActiveWards);

module.exports = router;
