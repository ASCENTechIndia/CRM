const express = require("express");
const router = express.Router();
const getComplaintTypesmasterlist = require("../../../controllers/CRM/Master/getComplaintTypesmasterlist");

router.get("/getComplaintTypesmasterlist", getComplaintTypesmasterlist);

module.exports = router;
