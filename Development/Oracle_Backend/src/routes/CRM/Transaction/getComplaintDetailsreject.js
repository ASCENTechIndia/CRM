
const express = require("express");
const router = express.Router();
const getComplaintDetailsreject = require("../../../controllers/CRM/Transaction/getComplaintDetailsreject");

router.get("/getComplaintDetailsreject", getComplaintDetailsreject);

module.exports = router;
