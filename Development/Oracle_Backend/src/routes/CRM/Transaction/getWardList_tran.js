const express = require("express");
const router = express.Router();
const getWardList_tran = require("../../../controllers/CRM/Transaction/getWardList_tran");

router.get("/getWardList_tran", getWardList_tran);

module.exports = router;
