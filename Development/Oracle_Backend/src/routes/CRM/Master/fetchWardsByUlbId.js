const express = require("express");
const router = express.Router();
const fetchWardsByUlbId = require("../../../controllers/CRM/Master/fetchWardsByUlbId");

router.get("/fetchWardsByUlbId", fetchWardsByUlbId);

module.exports = router;
