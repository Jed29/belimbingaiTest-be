const pool = require('../config/database');

class DepositType {
  static async getAll() {
    const query = `
      SELECT id, name, yearly_return, created_at
      FROM deposit_types
      ORDER BY yearly_return ASC
    `;
    
    const result = await pool.query(query);
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      yearly_return: parseFloat(row.yearly_return),
      monthly_return: parseFloat(row.yearly_return) / 12,
      created_at: row.created_at
    }));
  }

  static async findById(id) {
    const query = 'SELECT * FROM deposit_types WHERE id = $1';
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const depositType = result.rows[0];
    return {
      id: depositType.id,
      name: depositType.name,
      yearly_return: parseFloat(depositType.yearly_return),
      monthly_return: parseFloat(depositType.yearly_return) / 12,
      created_at: depositType.created_at
    };
  }

  static async exists(id) {
    const query = 'SELECT id FROM deposit_types WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  static async getDepositTypeWithAccounts() {
    const query = `
      SELECT dt.id, dt.name, dt.yearly_return,
             COUNT(a.id) as account_count,
             COALESCE(SUM(a.balance), 0) as total_balance
      FROM deposit_types dt
      LEFT JOIN accounts a ON dt.id = a.deposit_type_id
      GROUP BY dt.id, dt.name, dt.yearly_return
      ORDER BY dt.yearly_return ASC
    `;
    
    const result = await pool.query(query);
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      yearly_return: parseFloat(row.yearly_return),
      monthly_return: parseFloat(row.yearly_return) / 12,
      account_count: parseInt(row.account_count),
      total_balance: parseFloat(row.total_balance)
    }));
  }
}

module.exports = DepositType;