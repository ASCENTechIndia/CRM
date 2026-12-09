const express = require('express');
const router = express.Router();
const  getFilteredComplaints  = require('../../../controllers/CRM/Transaction/FrmAssignComplaintList');

router.get('/FilteredComplaints', getFilteredComplaints);

module.exports = router;

//http://localhost:5000/FilteredComplaints?fromDate=10-05-2022&toDate=10-05-2025&deptId=1&prabhagId=121&ulbId=5