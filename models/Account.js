const pool = require('../config/database');
const { calculateMonthsDifference, calculateAccumulatedReturns } = require('../utils/helpers');

class Account {
  static async create(customerId, depositTypeId) {
    const query = `
      INSERT INTO accounts (customer_id, deposit_type_id, balance)
      VALUES ($1, $2, 0.00)
      RETURNING id, customer_id, deposit_type_id, balance, created_at
    `;
    
    const result = await pool.query(query, [customerId, depositTypeId]);
    return result.rows[0];
  }

  static async findByCustomerId(customerId) {
    const query = `
      SELECT a.*, dt.name as deposit_type_name, dt.yearly_return
      FROM accounts a
      JOIN deposit_types dt ON a.deposit_type_id = dt.id
      WHERE a.customer_id = $1
    `;
    
    const result = await pool.query(query, [customerId]);
    return result.rows[0];
  }

  static async findById(accountId) {
    const query = `
      SELECT a.*, dt.name as deposit_type_name, dt.yearly_return,
             c.name as customer_name, c.email as customer_email
      FROM accounts a
      JOIN deposit_types dt ON a.deposit_type_id = dt.id
      JOIN customers c ON a.customer_id = c.id
      WHERE a.id = $1
    `;
    
    const result = await pool.query(query, [accountId]);
    return result.rows[0];
  }

  static async calculateCurrentBalance(accountId) {
    const account = await this.findById(accountId);
    if (!account) {
      throw new Error('Account not found');
    }

    const currentDate = new Date();
    const monthsElapsed = calculateMonthsDifference(account.created_at, currentDate);
    const accumulatedReturns = calculateAccumulatedReturns(
      parseFloat(account.balance),
      parseFloat(account.yearly_return),
      monthsElapsed
    );

    return {
      account_id: account.id,
      initial_balance: parseFloat(account.balance),
      accumulated_returns: accumulatedReturns,
      current_balance: parseFloat(account.balance) + accumulatedReturns,
      deposit_type: account.deposit_type_name,
      yearly_return: parseFloat(account.yearly_return),
      months_elapsed: monthsElapsed,
      created_at: account.created_at
    };
  }

  static async updateBalance(accountId, newBalance) {
    const query = `
      UPDATE accounts 
      SET balance = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await pool.query(query, [newBalance, accountId]);
    return result.rows[0];
  }

  static async hasExistingAccount(customerId) {
    const query = 'SELECT id FROM accounts WHERE customer_id = $1';
    const result = await pool.query(query, [customerId]);
    return result.rows.length > 0;
  }

  static async getAccountWithDetails(customerId) {
    const query = `
      SELECT a.id, a.balance, a.created_at,
             dt.name as deposit_type, dt.yearly_return,
             c.name as customer_name, c.email
      FROM accounts a
      JOIN deposit_types dt ON a.deposit_type_id = dt.id
      JOIN customers c ON a.customer_id = c.id
      WHERE a.customer_id = $1
    `;
    
    const result = await pool.query(query, [customerId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const account = result.rows[0];
    const currentBalance = await this.calculateCurrentBalance(account.id);
    
    return {
      ...account,
      balance: parseFloat(account.balance),
      yearly_return: parseFloat(account.yearly_return),
      current_balance_info: currentBalance
    };
  }
}

module.exports = Account;