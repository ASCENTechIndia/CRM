const express = require("express");
const router = express.Router();
const getComplaintSubtypes_t = require("../../../controllers/CRM/Transaction/getComplaintSubtypes_t");

router.get("/getComplaintSubtypes_t", getComplaintSubtypes_t);

module.exports = router;
