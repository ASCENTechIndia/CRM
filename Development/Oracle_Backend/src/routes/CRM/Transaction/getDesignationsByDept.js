

const express = require("express");
const router = express.Router();
const getDesignationsByDept = require("../../../controllers/CRM/Transaction/getDesignationsByDept");

router.get("/getDesignationsByDept", getDesignationsByDept);

module.exports = router;
