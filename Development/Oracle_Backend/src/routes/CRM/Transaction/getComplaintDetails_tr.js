

const express = require("express");
const router = express.Router();
const getComplaintDetails_tr = require("../../../controllers/CRM/Transaction/getComplaintDetails_tr");

router.get("/getComplaintDetails_tr", getComplaintDetails_tr);

module.exports = router;
