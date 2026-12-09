

const express = require("express");
const router = express.Router();
const getComplaintCounts = require("../../../controllers/CRM/Transaction/getComplaintCounts");

router.post("/getComplaintCounts", getComplaintCounts);

module.exports = router;
