const express = require("express");
const router = express.Router();
const getComplaintTypes_tr = require("../../../controllers/CRM/Transaction/getComplaintTypes_tr");

router.get("/getComplaintTypes_tr", getComplaintTypes_tr);

module.exports = router;
