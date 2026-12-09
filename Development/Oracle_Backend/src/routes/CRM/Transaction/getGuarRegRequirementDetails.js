const express = require("express");
const router = express.Router();
const getGuarRegRequirementDetails = require("../../../controllers/CRM/Transaction/getGuarRegRequirementDetails");

router.get("/getGuarRegRequirementDetails", getGuarRegRequirementDetails);

module.exports = router;
