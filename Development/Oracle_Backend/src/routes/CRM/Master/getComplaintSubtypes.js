const express = require("express");
const router = express.Router();
const getComplaintSubtypes = require("../../../controllers/CRM/Master/getComplaintSubtypes");

router.get("/getComplaintSubtypes", getComplaintSubtypes);

module.exports = router;
