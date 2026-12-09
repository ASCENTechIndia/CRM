

const express = require("express");
const router = express.Router();
const insertComplaintDocument = require("../../../controllers/CRM/Transaction/insertComplaintDocument");

router.post("/insertComplaintDocument", insertComplaintDocument);

module.exports = router;
