


const express = require("express");
const router = express.Router();
const updateComplaint = require("../../../controllers/CRM/Transaction/updateComplaint");

router.post("/updateComplaint", updateComplaint);

module.exports = router;
