const express = require("express");
const router = express.Router();
const getComplaintTypes_subtypemaster = require("../../../controllers/CRM/Master/getComplaintTypes_subtypemaster");

router.get("/getComplaintTypes_subtypemaster", getComplaintTypes_subtypemaster);

module.exports = router;
