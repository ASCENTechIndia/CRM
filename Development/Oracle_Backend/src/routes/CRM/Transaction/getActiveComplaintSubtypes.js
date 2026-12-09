const express = require("express");
const router = express.Router();
const getActiveComplaintSubtypes = require("../../../controllers/CRM/Transaction/getActiveComplaintSubtypes");

router.get("/getActiveComplaintSubtypes", getActiveComplaintSubtypes);

module.exports = router;
