



const express = require("express");
const router = express.Router();
const getComplaintStatusLog1 = require("../../../controllers/CRM/Transaction/getComplaintStatusLog1");

router.get("/getComplaintStatusLog1", getComplaintStatusLog1);

module.exports = router;
