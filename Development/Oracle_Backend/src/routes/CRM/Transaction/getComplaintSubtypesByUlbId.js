const express = require('express');
const router = express.Router();
const  getComplaintSubtypes  = require('../../../controllers/CRM/Transaction/getComplaintSubtypesByUlbId');

router.get('/ComplaintSubtypes', getComplaintSubtypes);

module.exports = router;

//http://localhost:5000/ComplaintSubtypes?ulbId=1&typeId=1