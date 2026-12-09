const express = require("express");
const router = express.Router();
const fetchComplaintTypes_t = require("../../../controllers/CRM/Transaction/fetchComplaintTypes_t");

router.get("/fetchComplaintTypes_t", fetchComplaintTypes_t);

module.exports = router;
