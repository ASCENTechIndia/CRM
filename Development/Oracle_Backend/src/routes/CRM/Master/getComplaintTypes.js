const express = require("express");
const router = express.Router();
const getComplaintTypes = require("../../../controllers/CRM/Master/getComplaintTypes");

router.get("/getComplaintTypes", getComplaintTypes);

module.exports = router;
