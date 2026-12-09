const express = require('express');
const router = express.Router();
const getLatestComplaintStatus = require('../../../controllers/CRM/Transaction/getLatestComplaintStatus');

router.get('/LatestComplaintStatus', getLatestComplaintStatus);

module.exports = router;
