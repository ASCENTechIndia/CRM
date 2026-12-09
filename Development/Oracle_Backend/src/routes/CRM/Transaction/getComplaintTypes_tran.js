
const express = require("express");
const router = express.Router();
const getComplaintTypes_tran = require("../../../controllers/CRM/Transaction/getComplaintTypes_tran");

router.get("/getComplaintTypes_tran", getComplaintTypes_tran);

module.exports = router;
