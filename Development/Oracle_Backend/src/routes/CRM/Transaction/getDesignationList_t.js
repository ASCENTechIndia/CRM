


const express = require("express");
const router = express.Router();
const getDesignationList_t = require("../../../controllers/CRM/Transaction/getDesignationList_t");

router.get("/getDesignationList_tr", getDesignationList_t);

module.exports = router;
