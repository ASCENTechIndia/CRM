const express = require("express");
const router = express.Router();
const getComplaintDocuments = require("../../../controllers/CRM/Transaction/getComplaintDocuments");

router.get("/getComplaintDocuments", getComplaintDocuments);

module.exports = router;
