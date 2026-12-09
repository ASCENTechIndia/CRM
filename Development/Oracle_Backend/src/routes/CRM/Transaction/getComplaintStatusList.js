

const express = require("express");
const router = express.Router();
const getComplaintStatusList = require("../../../controllers/CRM/Transaction/getComplaintStatusList");

router.get("/getComplaintStatusList", getComplaintStatusList);

module.exports = router;
