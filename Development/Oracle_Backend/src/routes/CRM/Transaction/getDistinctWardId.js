const express = require("express");
const router = express.Router();

// Import the controller
const getDistinctWardId = require("../../../controllers/CRM/Transaction/getDistinctWardId");

// Define the route
router.get("/getDistinctWardId", getDistinctWardId);

module.exports = router;
