const express = require("express");
const router = express.Router();
const getComplaintSubTypeDetails = require("../../../controllers/CRM/Master/getComplaintSubTypeDetails");

router.get("/getComplaintSubTypeDetails", getComplaintSubTypeDetails);

module.exports = router;
