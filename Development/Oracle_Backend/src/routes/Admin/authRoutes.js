const express = require('express');
const { login, authLogin,  checkJwt, getMe, refreshToken, logout, silentAuthProcess } = require('../../../src/controllers/Admin/authController');

const router = express.Router();

const  isValidToken  = require('../../../src/controllers/Admin/isValidToken');

router.post('/validate-token', isValidToken);
router.post("/CRM-login", login);
router.post("/api/login", authLogin);
router.get("/api/me", checkJwt, getMe);
router.post("/api/refresh", refreshToken);
router.post("/api/logout", logout);

// ⚡ Silent Login endpoints
router.post("/CRM-silent-auth", silentAuthProcess);

module.exports = router;

