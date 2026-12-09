


const express = require("express");
const router = express.Router();
const getDesignationList_t = require("../../../controllers/CRM/Transaction/getDesignationList");

router.get("/getDesignationList_t", getDesignationList_t);

module.exports = router;
