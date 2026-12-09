const express = require('express');
const getComplaintTypesByUlbId = require('../../../controllers/CRM/Transaction/getComplaintTypesByUlbId');
const router = express.Router();

router.get('/ComplaintTypesByUlbId/:ulbid', getComplaintTypesByUlbId);

module.exports = router;

//http://localhost:5000/ComplaintTypesByUlbId/5