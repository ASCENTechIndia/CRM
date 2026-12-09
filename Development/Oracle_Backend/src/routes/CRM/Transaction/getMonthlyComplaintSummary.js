 
const express = require('express');
const router = express.Router();
const getMonthlyComplaintSummary = require('../../../controllers/CRM/Transaction/getMonthlyComplaintSummary');

router.get('/getMonthlyComplaintSummary', getMonthlyComplaintSummary);

module.exports = router;
