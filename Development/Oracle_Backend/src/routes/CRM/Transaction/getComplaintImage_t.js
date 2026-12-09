

const express = require("express");
const router = express.Router();
const getComplaintImage_t = require("../../../controllers/CRM/Transaction/getComplaintImage_t");

router.get("/getComplaintImage_t", getComplaintImage_t);

module.exports = router;
