const express = require("express");
const router = express.Router();
const getComplaintTypes = require("../../../controllers/CRM/Transaction/getComplaintTypes");

router.get("/getComplaintTypes_tranc", getComplaintTypes);

module.exports = router;
