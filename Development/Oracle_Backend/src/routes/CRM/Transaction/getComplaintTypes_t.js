const express = require("express");
const router = express.Router();
const getComplaintTypes_t = require("../../../controllers/CRM/Transaction/getComplaintTypes_t");

router.get("/getComplaintTypes_t", getComplaintTypes_t);

module.exports = router;
