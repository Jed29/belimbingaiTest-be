const { verifyToken, formatResponse } = require('../utils/helpers');
const pool = require('../config/database');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json(
        formatResponse(false, 'Access token required')
      );
    }

    const decoded = verifyToken(token);
    const customerId = decoded.id;

    const customerQuery = 'SELECT id, name, email FROM customers WHERE id = $1';
    const customerResult = await pool.query(customerQuery, [customerId]);

    if (customerResult.rows.length === 0) {
      return res.status(401).json(
        formatResponse(false, 'Invalid token - customer not found')
      );
    }

    req.customer = customerResult.rows[0];
    next();
  } catch (error) {
    return res.status(401).json(
      formatResponse(false, 'Invalid or expired token', null, error.message)
    );
  }
};

module.exports = { authenticateToken };