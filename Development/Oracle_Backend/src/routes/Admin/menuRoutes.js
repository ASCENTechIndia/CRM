const express = require('express');
const router = express.Router();
const getMenus  = require('../../../src/controllers/Admin/menuController');

router.get('/CRM_Menus', getMenus);

module.exports = router;