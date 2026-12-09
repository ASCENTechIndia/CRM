const express = require("express");
const router = express.Router();
const getDeptList = require("../../../controllers/CRM/Transaction/getDeptList");

router.get("/getDeptList", getDeptList);

module.exports = router;
