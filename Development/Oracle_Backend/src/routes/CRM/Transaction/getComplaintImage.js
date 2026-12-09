const express = require("express");
const router = express.Router();
const getComplaintImage = require("../../../controllers/CRM/Transaction/getComplaintImage");

router.get("/getComplaintImage", getComplaintImage);

module.exports = router;
