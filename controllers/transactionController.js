const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { validateInput, transactionSchema } = require('../utils/validation');
const { formatResponse } = require('../utils/helpers');
const pool = require('../config/database');

const makeDeposit = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const validatedData = validateInput(transactionSchema, req.body);
    const customerId = req.customer.id;
    const { amount, transaction_date } = validatedData;

    const account = await Account.findByCustomerId(customerId);
    if (!account) {
      await client.query('ROLLBACK');
      return res.status(404).json(
        formatResponse(false, 'Account not found')
      );
    }

    const currentBalanceInfo = await Account.calculateCurrentBalance(account.id);
    const newBalance = currentBalanceInfo.current_balance + amount;

    await Account.updateBalance(account.id, newBalance);

    const transactionData = {
      account_id: account.id,
      type: 'deposit',
      amount,
      transaction_date,
      balance_after: newBalance
    };

    const newTransaction = await Transaction.create(transactionData);

    await client.query('COMMIT');

    res.status(201).json(
      formatResponse(true, 'Deposit successful', {
        transaction_id: newTransaction.id,
        amount: parseFloat(newTransaction.amount),
        balance_after: parseFloat(newTransaction.balance_after),
        transaction_date: newTransaction.transaction_date,
        type: newTransaction.type
      })
    );
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json(
      formatResponse(false, 'Deposit failed', null, error.message)
    );
  } finally {
    client.release();
  }
};

const makeWithdrawal = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const validatedData = validateInput(transactionSchema, req.body);
    const customerId = req.customer.id;
    const { amount, transaction_date } = validatedData;

    const account = await Account.findByCustomerId(customerId);
    if (!account) {
      await client.query('ROLLBACK');
      return res.status(404).json(
        formatResponse(false, 'Account not found')
      );
    }

    const currentBalanceInfo = await Account.calculateCurrentBalance(account.id);
    
    if (currentBalanceInfo.current_balance < amount) {
      await client.query('ROLLBACK');
      return res.status(400).json(
        formatResponse(false, 'Insufficient balance', {
          available_balance: currentBalanceInfo.current_balance,
          requested_amount: amount,
          shortage: amount - currentBalanceInfo.current_balance
        })
      );
    }

    const newBalance = currentBalanceInfo.current_balance - amount;

    await Account.updateBalance(account.id, newBalance);

    const transactionData = {
      account_id: account.id,
      type: 'withdrawal',
      amount,
      transaction_date,
      balance_after: newBalance
    };

    const newTransaction = await Transaction.create(transactionData);

    await client.query('COMMIT');

    res.status(201).json(
      formatResponse(true, 'Withdrawal successful', {
        transaction_id: newTransaction.id,
        amount: parseFloat(newTransaction.amount),
        balance_after: parseFloat(newTransaction.balance_after),
        transaction_date: newTransaction.transaction_date,
        type: newTransaction.type
      })
    );
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json(
      formatResponse(false, 'Withdrawal failed', null, error.message)
    );
  } finally {
    client.release();
  }
};

const getTransactionHistory = async (req, res) => {
  try {
    const customerId = req.customer.id;
    const limit = parseInt(req.query.limit) || 50;
    const page = parseInt(req.query.page) || 1;
    const offset = (page - 1) * limit;

    const account = await Account.findByCustomerId(customerId);
    if (!account) {
      return res.status(404).json(
        formatResponse(false, 'Account not found')
      );
    }

    const transactions = await Transaction.getTransactionHistory(customerId, limit, offset);
    const stats = await Transaction.getTransactionStats(account.id);

    res.json(
      formatResponse(true, 'Transaction history retrieved successfully', {
        transactions,
        pagination: {
          page,
          limit,
          total_transactions: stats.total_transactions
        },
        statistics: stats
      })
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve transaction history', null, error.message)
    );
  }
};

const getTransactionById = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const customerId = req.customer.id;

    const transaction = await Transaction.findById(transactionId);
    if (!transaction) {
      return res.status(404).json(
        formatResponse(false, 'Transaction not found')
      );
    }

    if (transaction.customer_id !== customerId) {
      return res.status(403).json(
        formatResponse(false, 'Access denied to this transaction')
      );
    }

    res.json(
      formatResponse(true, 'Transaction details retrieved successfully', transaction)
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve transaction details', null, error.message)
    );
  }
};

module.exports = {
  makeDeposit,
  makeWithdrawal,
  getTransactionHistory,
  getTransactionById
};