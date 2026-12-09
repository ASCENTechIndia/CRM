


const express = require("express");
const router = express.Router();
const getUserDetails = require("../../../controllers/CRM/Transaction/getUserDetails");

router.get("/getUserDetails_tran", getUserDetails);

module.exports = router;
