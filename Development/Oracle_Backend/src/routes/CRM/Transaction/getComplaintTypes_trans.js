

const express = require("express");
const router = express.Router();
const getComplaintTypes_trans = require("../../../controllers/CRM/Transaction/getComplaintTypes_trans");

router.get("/getComplaintTypes_trans", getComplaintTypes_trans);

module.exports = router;
