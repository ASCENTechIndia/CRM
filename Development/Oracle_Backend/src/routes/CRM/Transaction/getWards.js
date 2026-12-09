const express = require("express");
const router = express.Router();
const getWards = require("../../../controllers/CRM/Transaction/getWards");

router.get("/getWards", getWards);

module.exports = router;
