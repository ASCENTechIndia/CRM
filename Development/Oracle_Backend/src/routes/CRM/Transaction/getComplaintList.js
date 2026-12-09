const express = require("express");
const router = express.Router();
const getComplaintList = require("../../../controllers/CRM/Transaction/getComplaintList");

router.post("/getComplaintList", getComplaintList);

module.exports = router;
