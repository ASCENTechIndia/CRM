const express = require("express");
const router = express.Router();
const fetchComplaintImage = require("../../../controllers/CRM/Transaction/fetchComplaintImage");

router.get("/fetchComplaintImage", fetchComplaintImage);

module.exports = router;
