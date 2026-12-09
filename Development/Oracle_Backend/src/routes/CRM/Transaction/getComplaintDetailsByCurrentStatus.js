const express = require('express');
const router = express.Router();
const getComplaintDetailsByCurrentStatus = require('../../../controllers/CRM/Transaction/getComplaintDetailsByCurrentStatus');

router.get('/ComplaintDetailByCurrentStatus', getComplaintDetailsByCurrentStatus);

module.exports = router;

//http://localhost:5000/ComplaintDetailByCurrentStatus?ulbId=5&complaintNo=CMP220500027&currentStatus=CL