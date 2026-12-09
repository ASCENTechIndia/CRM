const express = require("express");
const router = express.Router();
const fetchUserDetails = require("../../controllers/Admin/fetchUserDetails");

router.post("/fetchUserDetails", fetchUserDetails);

module.exports = router;
