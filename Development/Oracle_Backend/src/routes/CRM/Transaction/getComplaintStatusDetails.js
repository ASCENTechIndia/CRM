const express = require("express");
const router = express.Router();
const getComplaintStatusDetails = require("../../../controllers/CRM/Transaction/getComplaintStatusDetails");

router.get("/getComplaintStatusDetails", getComplaintStatusDetails);

module.exports = router;
