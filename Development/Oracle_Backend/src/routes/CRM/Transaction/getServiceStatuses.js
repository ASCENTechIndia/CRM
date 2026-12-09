const express = require("express");
const router = express.Router();
const getServiceStatuses = require("../../../controllers/CRM/Transaction/getServiceStatuses");

router.get("/getServiceStatuses", getServiceStatuses);

module.exports = router;
