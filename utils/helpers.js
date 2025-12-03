const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const hashPassword = async (password) => {
  const rounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
  return await bcrypt.hash(password, rounds);
};

const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const calculateMonthsDifference = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const years = end.getFullYear() - start.getFullYear();
  const months = end.getMonth() - start.getMonth();
  
  return years * 12 + months;
};

const calculateAccumulatedReturns = (principal, yearlyRate, months) => {
  const monthlyRate = yearlyRate / 12;
  return principal * monthlyRate * months;
};


const formatResponse = (success, message, data = null, error = null) => {
  const response = { success, message };
  
  if (data) response.data = data;
  if (error) response.error = error;
  
  return response;
};

module.exports = {
  hashPassword,
  comparePassword,
  generateToken,
  verifyToken,
  calculateMonthsDifference,
  calculateAccumulatedReturns,
  formatResponse
};