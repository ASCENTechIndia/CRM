

const express = require("express");
const router = express.Router();
const getDepartmentsWithComplaintSubtypes = require("../../../controllers/CRM/Transaction/getDepartmentsWithComplaintSubtypes");

router.get("/getDepartmentsWithComplaintSubtypes", getDepartmentsWithComplaintSubtypes);

module.exports = router;
