const pool = require('../config/database');

class Transaction {
  static async create(transactionData) {
    const { account_id, type, amount, transaction_date, balance_after } = transactionData;
    
    const query = `
      INSERT INTO transactions (account_id, type, amount, transaction_date, balance_after)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      account_id, type, amount, transaction_date, balance_after
    ]);
    
    return result.rows[0];
  }

  static async findByAccountId(accountId, limit = 50, offset = 0) {
    const query = `
      SELECT t.*, a.customer_id,
             dt.name as deposit_type, dt.yearly_return
      FROM transactions t
      JOIN accounts a ON t.account_id = a.id
      JOIN deposit_types dt ON a.deposit_type_id = dt.id
      WHERE t.account_id = $1
      ORDER BY t.transaction_date DESC, t.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await pool.query(query, [accountId, limit, offset]);
    return result.rows.map(row => ({
      ...row,
      amount: parseFloat(row.amount),
      balance_after: parseFloat(row.balance_after),
      yearly_return: parseFloat(row.yearly_return)
    }));
  }

  static async getTransactionHistory(customerId, limit = 50, offset = 0) {
    const query = `
      SELECT t.*, a.customer_id,
             dt.name as deposit_type
      FROM transactions t
      JOIN accounts a ON t.account_id = a.id
      JOIN deposit_types dt ON a.deposit_type_id = dt.id
      WHERE a.customer_id = $1
      ORDER BY t.transaction_date DESC, t.created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    const result = await pool.query(query, [customerId, limit, offset]);
    return result.rows.map(row => ({
      id: row.id,
      type: row.type,
      amount: parseFloat(row.amount),
      transaction_date: row.transaction_date,
      balance_after: parseFloat(row.balance_after),
      created_at: row.created_at,
      deposit_type: row.deposit_type
    }));
  }

  static async getTransactionStats(accountId) {
    const query = `
      SELECT 
        COUNT(*) as total_transactions,
        COUNT(CASE WHEN type = 'deposit' THEN 1 END) as total_deposits,
        COUNT(CASE WHEN type = 'withdrawal' THEN 1 END) as total_withdrawals,
        COALESCE(SUM(CASE WHEN type = 'deposit' THEN amount END), 0) as total_deposited,
        COALESCE(SUM(CASE WHEN type = 'withdrawal' THEN amount END), 0) as total_withdrawn,
        MIN(transaction_date) as first_transaction,
        MAX(transaction_date) as last_transaction
      FROM transactions
      WHERE account_id = $1
    `;
    
    const result = await pool.query(query, [accountId]);
    const stats = result.rows[0];
    
    return {
      total_transactions: parseInt(stats.total_transactions),
      total_deposits: parseInt(stats.total_deposits),
      total_withdrawals: parseInt(stats.total_withdrawals),
      total_deposited: parseFloat(stats.total_deposited),
      total_withdrawn: parseFloat(stats.total_withdrawn),
      first_transaction: stats.first_transaction,
      last_transaction: stats.last_transaction
    };
  }

  static async findById(transactionId) {
    const query = `
      SELECT t.*, a.customer_id,
             dt.name as deposit_type, dt.yearly_return,
             c.name as customer_name, c.email as customer_email
      FROM transactions t
      JOIN accounts a ON t.account_id = a.id
      JOIN deposit_types dt ON a.deposit_type_id = dt.id
      JOIN customers c ON a.customer_id = c.id
      WHERE t.id = $1
    `;
    
    const result = await pool.query(query, [transactionId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const transaction = result.rows[0];
    return {
      ...transaction,
      amount: parseFloat(transaction.amount),
      balance_after: parseFloat(transaction.balance_after),
      yearly_return: parseFloat(transaction.yearly_return)
    };
  }
}

module.exports = Transaction;