const express = require("express");
const router = express.Router();
const getFilteredComplaints = require("../../../controllers/CRM/Transaction/getFilteredComplaints");

router.get("/getFilteredComplaints", getFilteredComplaints);

module.exports = router;
