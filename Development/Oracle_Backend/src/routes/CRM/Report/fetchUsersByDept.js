const express = require("express");
const router = express.Router();
const { fetchUsersByDept, fetchUsersByulb } = require("../../../controllers/CRM/Report/fetchUsersByDept");

router.get("/fetchUsersByDept", fetchUsersByDept);
router.get("/fetchUsersByulb", fetchUsersByulb);

module.exports = router;
