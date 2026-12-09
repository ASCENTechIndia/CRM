const express = require("express");
const router = express.Router();
const fetchAgingComplaintDetails = require("../../../controllers/CRM/Report/fetchAgingComplaintDetails");

router.get("/fetchAgingComplaintDetails", fetchAgingComplaintDetails);

module.exports = router;