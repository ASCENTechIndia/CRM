const express = require("express");
const router = express.Router();
const getComplaintSubtypes_tr = require("../../../controllers/CRM/Transaction/getComplaintSubtypes_tr");

router.get("/getComplaintSubtypes_tr", getComplaintSubtypes_tr);

module.exports = router;
