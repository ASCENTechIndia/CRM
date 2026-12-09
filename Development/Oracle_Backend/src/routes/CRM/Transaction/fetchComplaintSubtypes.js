const express = require("express");
const router = express.Router();
const fetchComplaintSubtypes = require("../../../controllers/CRM/Transaction/fetchComplaintSubtypes");

router.get("/fetchComplaintSubtypes_tranc", fetchComplaintSubtypes);

module.exports = router;
