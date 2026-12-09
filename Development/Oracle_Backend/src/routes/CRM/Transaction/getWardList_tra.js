
const express = require("express");
const router = express.Router();
const getWardList_tra = require("../../../controllers/CRM/Transaction/getWardList_tra");

router.get("/getWardList_tra", getWardList_tra);

module.exports = router;
