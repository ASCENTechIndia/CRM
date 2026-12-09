const express = require("express");
const router = express.Router();
const getComplaintSubTypesfortrans = require("../../../controllers/CRM/Transaction/getComplaintSubTypesfortrans");

router.get("/getComplaintSubTypesfortrans", getComplaintSubTypesfortrans);

module.exports = router;
