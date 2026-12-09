
const express = require("express");
const router = express.Router();
const getDesignationList_ = require("../../../controllers/CRM/Transaction/getDesignationList_");

router.get("/getDesignationList_", getDesignationList_);

module.exports = router;
