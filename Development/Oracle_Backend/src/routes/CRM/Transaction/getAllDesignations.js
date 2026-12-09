const express = require('express');
const router = express.Router();
const getDesignations = require('../../../controllers/CRM/Transaction/getAllDesignations');

router.get('/AllDesignations', getDesignations);

module.exports = router;

//http://localhost:5000/AllDesignations