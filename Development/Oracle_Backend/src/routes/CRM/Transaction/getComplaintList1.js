


const express = require("express");
const router = express.Router();
const getComplaintList1 = require("../../../controllers/CRM/Transaction/getComplaintList1");

router.get("/getComplaintList1", getComplaintList1);

module.exports = router;
