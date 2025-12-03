const pool = require('../config/database');
const { hashPassword, comparePassword } = require('../utils/helpers');

class Customer {
  static async create(customerData) {
    const { name, email, password } = customerData;
    const hashedPassword = await hashPassword(password);
    
    const query = `
      INSERT INTO customers (name, email, password)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, created_at
    `;
    
    const result = await pool.query(query, [name, email, hashedPassword]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const query = 'SELECT * FROM customers WHERE email = $1';
    const result = await pool.query(query, [email]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = `
      SELECT c.id, c.name, c.email, c.created_at,
             a.id as account_id, a.balance, a.created_at as account_created_at,
             dt.name as deposit_type, dt.yearly_return
      FROM customers c
      LEFT JOIN accounts a ON c.id = a.customer_id
      LEFT JOIN deposit_types dt ON a.deposit_type_id = dt.id
      WHERE c.id = $1
    `;
    
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const customer = {
      id: result.rows[0].id,
      name: result.rows[0].name,
      email: result.rows[0].email,
      created_at: result.rows[0].created_at,
      account: null
    };

    if (result.rows[0].account_id) {
      customer.account = {
        id: result.rows[0].account_id,
        balance: parseFloat(result.rows[0].balance),
        deposit_type: result.rows[0].deposit_type,
        yearly_return: parseFloat(result.rows[0].yearly_return),
        created_at: result.rows[0].account_created_at
      };
    }

    return customer;
  }

  static async validatePassword(email, password) {
    const customer = await this.findByEmail(email);
    if (!customer) {
      return null;
    }

    const isValid = await comparePassword(password, customer.password);
    if (!isValid) {
      return null;
    }

    const { password: _, ...customerWithoutPassword } = customer;
    return customerWithoutPassword;
  }

  static async getAllCustomers() {
    const query = `
      SELECT c.id, c.name, c.email, c.created_at,
             COUNT(a.id) as has_account
      FROM customers c
      LEFT JOIN accounts a ON c.id = a.customer_id
      GROUP BY c.id, c.name, c.email, c.created_at
      ORDER BY c.created_at DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = Customer;