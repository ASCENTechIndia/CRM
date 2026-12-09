
const express = require("express");
const router = express.Router();
const getCorporationDetails = require("../../../controllers/CRM/Transaction/getCorporationDetails");

router.get("/getCorporationDetails", getCorporationDetails);

module.exports = router;

