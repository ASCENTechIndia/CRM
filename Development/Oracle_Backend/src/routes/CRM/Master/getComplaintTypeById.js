const express = require("express");
const router = express.Router();
const getComplaintTypeById = require("../../../controllers/CRM/Master/getComplaintTypeById");

router.get("/getComplaintTypeById", getComplaintTypeById);

module.exports = router;
