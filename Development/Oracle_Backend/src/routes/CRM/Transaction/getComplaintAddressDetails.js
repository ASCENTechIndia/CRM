const express = require("express");
const router = express.Router();

// Import the controller
const getComplaintAddress = require("../../../controllers/CRM/Transaction/getComplaintAddressDetails");

// Define the GET route
router.get("/complaint-address", getComplaintAddress);

module.exports = router;

//http://localhost:5000/complaint-address?ulbId=5&complaintNo=CMP220500027
