

const express = require("express");
const router = express.Router();
const getUserDetails_tr = require("../../../controllers/CRM/Transaction/getUserDetails_tr");

router.get("/getUserDetails_tr", getUserDetails_tr);

module.exports = router;
