const express = require('express');
const fetchDeptNameAndDeptId = require('../../../controllers/CRM/Transaction/fetchDeptNameAndDeptId');
const router = express.Router();

router.get('/fetchDeptNameAndDeptId/:orgId/:deptIdList?', fetchDeptNameAndDeptId);

module.exports = router;