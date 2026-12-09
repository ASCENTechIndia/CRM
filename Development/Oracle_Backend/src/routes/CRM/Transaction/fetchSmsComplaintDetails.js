const express = require("express");
const router = express.Router();
const fetchSmsComplaintDetails = require("../../../controllers/CRM/Transaction/fetchSmsComplaintDetails");

router.get("/fetchSmsComplaintDetails", fetchSmsComplaintDetails);

module.exports = router;
