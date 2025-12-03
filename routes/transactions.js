const express = require('express');
const router = express.Router();
const { 
  makeDeposit, 
  makeWithdrawal, 
  getTransactionHistory, 
  getTransactionById 
} = require('../controllers/transactionController');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

router.post('/deposit', makeDeposit);

router.post('/withdrawal', makeWithdrawal);

router.get('/history', getTransactionHistory);

router.get('/:transactionId', getTransactionById);

module.exports = router;