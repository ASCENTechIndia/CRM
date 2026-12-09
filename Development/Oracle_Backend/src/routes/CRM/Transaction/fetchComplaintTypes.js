const express = require("express");
const router = express.Router();
const fetchComplaintTypes = require("../../../controllers/CRM/Transaction/fetchComplaintTypes");

router.get("/fetchComplaintTypes_tranc", fetchComplaintTypes);

module.exports = router;
