

const express = require("express");
const router = express.Router();
const getComplaintDetails_t = require("../../../controllers/CRM/Transaction/getComplaintDetails_t");

router.get("/getComplaintDetails_t", getComplaintDetails_t);

module.exports = router;
