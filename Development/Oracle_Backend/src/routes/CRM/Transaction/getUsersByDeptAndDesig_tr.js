
const express = require("express");
const router = express.Router();
const getUsersByDeptAndDesig_tr = require("../../../controllers/CRM/Transaction/getUsersByDeptAndDesig_tr");

router.post("/getUsersByDeptAndDesig_tr", getUsersByDeptAndDesig_tr);

module.exports = router;
