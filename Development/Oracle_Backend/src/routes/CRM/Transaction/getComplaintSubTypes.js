const express = require("express");
const router = express.Router();
const getComplaintSubTypes = require("../../../controllers/CRM/Transaction/getComplaintSubTypes");

router.get("/getComplaintSubTypes_tr", getComplaintSubTypes);

module.exports = router;
