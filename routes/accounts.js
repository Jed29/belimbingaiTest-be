const express = require('express');
const router = express.Router();
const { createAccount, getAccountBalance, getAccountDetails } = require('../controllers/accountController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.post('/create', createAccount);

router.get('/balance', getAccountBalance);

router.get('/details', getAccountDetails);

module.exports = router;