const express = require("express");
const router = express.Router();
const getCorporations = require("../../../controllers/CRM/Master/getCorporations");

router.get("/getCorporations", getCorporations);

module.exports = router;
