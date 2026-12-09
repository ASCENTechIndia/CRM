const express = require("express");
const router = express.Router();

// Import the controller
const getComplaintSubtypes = require("../../../controllers/CRM/Transaction/getComplaintSubtypesDetails");

// Define the route
router.get("/complaint-subtypesDetails", getComplaintSubtypes);

module.exports = router;
