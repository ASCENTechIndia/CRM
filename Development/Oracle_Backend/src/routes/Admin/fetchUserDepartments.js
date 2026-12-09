const express = require('express');
const router = express.Router();
const fetchUserDepartments  = require('../../../src/controllers/Admin/fetchUserDepartments');

router.get('/fetchUserDepartments', fetchUserDepartments);

module.exports = router;