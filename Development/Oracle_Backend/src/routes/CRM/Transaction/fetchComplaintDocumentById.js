const express = require("express");
const router = express.Router();
const fetchComplaintDocumentById = require("../../../controllers/CRM/Transaction/fetchComplaintDocumentById");

router.get("/fetchComplaintDocumentById", fetchComplaintDocumentById);

module.exports = router;
