const express = require("express");
const router = express.Router();
const getComplaintList_t = require("../../../controllers/CRM/Transaction/getComplaintList_t");

router.get("/getComplaintList_t", getComplaintList_t);

module.exports = router;
