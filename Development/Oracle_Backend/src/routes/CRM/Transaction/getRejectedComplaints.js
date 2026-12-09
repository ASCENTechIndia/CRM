

const express = require("express");
const router = express.Router();
const getRejectedComplaints = require("../../../controllers/CRM/Transaction/getRejectedComplaints");

router.get("/getRejectedComplaints", getRejectedComplaints);

module.exports = router;
