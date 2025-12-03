const Customer = require('../models/Customer');
const { validateInput, customerRegisterSchema, customerLoginSchema } = require('../utils/validation');
const { generateToken, formatResponse } = require('../utils/helpers');

const register = async (req, res) => {
  try {
    const validatedData = validateInput(customerRegisterSchema, req.body);
    
    const existingCustomer = await Customer.findByEmail(validatedData.email);
    if (existingCustomer) {
      return res.status(400).json(
        formatResponse(false, 'Email already registered')
      );
    }

    const newCustomer = await Customer.create(validatedData);
    
    res.status(201).json(
      formatResponse(true, 'Customer registered successfully', {
        customer: newCustomer
      })
    );
  } catch (error) {
    res.status(400).json(
      formatResponse(false, 'Registration failed', null, error.message)
    );
  }
};

const login = async (req, res) => {
  try {
    const validatedData = validateInput(customerLoginSchema, req.body);
    const { email, password } = validatedData;

    const customer = await Customer.validatePassword(email, password);
    if (!customer) {
      return res.status(401).json(
        formatResponse(false, 'Invalid email or password')
      );
    }

    const token = generateToken({ id: customer.id, email: customer.email });

    res.json(
      formatResponse(true, 'Login successful', {
        token,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email
        }
      })
    );
  } catch (error) {
    res.status(400).json(
      formatResponse(false, 'Login failed', null, error.message)
    );
  }
};

const getProfile = async (req, res) => {
  try {
    const customerId = req.customer.id;
    const customerProfile = await Customer.findById(customerId);
    
    if (!customerProfile) {
      return res.status(404).json(
        formatResponse(false, 'Customer profile not found')
      );
    }

    res.json(
      formatResponse(true, 'Profile retrieved successfully', customerProfile)
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve profile', null, error.message)
    );
  }
};

module.exports = {
  register,
  login,
  getProfile
};