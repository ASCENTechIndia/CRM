const express = require('express');
const router = express.Router();
const getComplaintSummary = require('../../../controllers/CRM/Transaction/getComplaintSummary');

router.get('/Complaint-summary', getComplaintSummary);

module.exports = router;
