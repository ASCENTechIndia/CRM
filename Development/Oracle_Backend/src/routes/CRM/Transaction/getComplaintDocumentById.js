const express = require("express");
const router = express.Router();
const getComplaintDocumentById = require("../../../controllers/CRM/Transaction/getComplaintDocumentById");

router.get("/getComplaintDocumentById", getComplaintDocumentById);

module.exports = router;
