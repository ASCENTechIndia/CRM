

const express = require("express");
const router = express.Router();
const getWardList_t = require("../../../controllers/CRM/Transaction/getWardList_t");

router.get("/getWardList_t", getWardList_t);

module.exports = router;
