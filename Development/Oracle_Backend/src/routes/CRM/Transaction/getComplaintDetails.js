
const express = require("express");
const router = express.Router();
const getComplaintDetails = require("../../../controllers/CRM/Transaction/getComplaintDetails");

router.get("/getComplaintDetails", getComplaintDetails);

module.exports = router;
