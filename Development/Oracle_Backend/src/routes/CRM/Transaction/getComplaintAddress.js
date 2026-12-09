const express = require("express");
const router = express.Router();
const getComplaintAddress = require("../../../controllers/CRM/Transaction/getComplaintAddress");

router.get("/getComplaintAddress", getComplaintAddress);

module.exports = router;
