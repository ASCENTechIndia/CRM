

const express = require("express");
const router = express.Router();
const getRejectedComplaintStatus = require("../../../controllers/CRM/Transaction/getRejectedComplaintStatus");

router.get("/getRejectedComplaintStatus", getRejectedComplaintStatus);

module.exports = router;
