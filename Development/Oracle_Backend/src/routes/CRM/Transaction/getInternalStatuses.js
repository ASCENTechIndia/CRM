const express = require("express");
const router = express.Router();
const getInternalStatuses = require("../../../controllers/CRM/Transaction/getInternalStatuses");

router.get("/getInternalStatuses", getInternalStatuses);

module.exports = router;
