const express = require("express");
const router = express.Router();
const getComplaintTypesfortran = require("../../../controllers/CRM/Transaction/getComplaintTypesfortran");

router.get("/getComplaintTypesfortran", getComplaintTypesfortran);

module.exports = router;
