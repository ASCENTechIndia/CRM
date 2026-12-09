const express = require("express");
const router = express.Router();
const getComplaintTypeConfig = require("../../../controllers/CRM/Transaction/getComplaintTypeConfig");

router.get("/getComplaintTypeConfig", getComplaintTypeConfig);

module.exports = router;
