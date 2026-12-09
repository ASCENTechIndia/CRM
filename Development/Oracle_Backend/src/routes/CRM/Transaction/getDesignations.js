
const express = require("express");
const router = express.Router();
const getDesignations = require("../../../controllers/CRM/Transaction/getDesignations");

router.get("/getDesignations", getDesignations);

module.exports = router;
