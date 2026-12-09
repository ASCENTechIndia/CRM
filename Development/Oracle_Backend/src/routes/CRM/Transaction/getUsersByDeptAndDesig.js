
const express = require("express");
const router = express.Router();
const getUsersByDeptAndDesig = require("../../../controllers/CRM/Transaction/getUsersByDeptAndDesig");

router.get("/getUsersByDeptAndDesig", getUsersByDeptAndDesig);

module.exports = router;
