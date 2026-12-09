const express = require("express");
const router = express.Router();
const fetchClosedComplaints = require("../../../controllers/CRM/Report/fetchClosedComplaints");

router.get("/fetchClosedComplaints", fetchClosedComplaints);

module.exports = router;
