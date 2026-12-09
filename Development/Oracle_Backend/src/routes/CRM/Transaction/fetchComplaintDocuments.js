const express = require("express");
const router = express.Router();
const fetchComplaintDocuments = require("../../../controllers/CRM/Transaction/fetchComplaintDocuments");

router.get("/fetchComplaintDocuments", fetchComplaintDocuments);

module.exports = router;
