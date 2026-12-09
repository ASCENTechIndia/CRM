
const express = require("express");
const router = express.Router();
const getComplaintImage_tra = require("../../../controllers/CRM/Transaction/getComplaintImage_tra");

router.get("/getComplaintImage_tra", getComplaintImage_tra);

module.exports = router;
