
const express = require("express");
const router = express.Router();
const deleteComplaintDoc = require("../../../controllers/CRM/Transaction/deleteComplaintDoc");

router.post("/deleteComplaintDoc", deleteComplaintDoc);

module.exports = router;
