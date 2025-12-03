const Account = require('../models/Account');
const DepositType = require('../models/DepositType');
const { validateInput, accountCreateSchema } = require('../utils/validation');
const { formatResponse } = require('../utils/helpers');

const createAccount = async (req, res) => {
  try {
    const validatedData = validateInput(accountCreateSchema, req.body);
    const customerId = req.customer.id;
    const { deposit_type_id } = validatedData;

    const hasAccount = await Account.hasExistingAccount(customerId);
    if (hasAccount) {
      return res.status(400).json(
        formatResponse(false, 'Customer can only have one account')
      );
    }

    const depositTypeExists = await DepositType.exists(deposit_type_id);
    if (!depositTypeExists) {
      return res.status(400).json(
        formatResponse(false, 'Invalid deposit type selected')
      );
    }

    const newAccount = await Account.create(customerId, deposit_type_id);
    const depositType = await DepositType.findById(deposit_type_id);

    res.status(201).json(
      formatResponse(true, 'Account created successfully', {
        id: newAccount.id,
        customer_id: newAccount.customer_id,
        deposit_type: depositType.name,
        yearly_return: depositType.yearly_return,
        balance: parseFloat(newAccount.balance),
        created_at: newAccount.created_at
      })
    );
  } catch (error) {
    res.status(400).json(
      formatResponse(false, 'Failed to create account', null, error.message)
    );
  }
};

const getAccountBalance = async (req, res) => {
  try {
    const customerId = req.customer.id;
    
    const account = await Account.findByCustomerId(customerId);
    if (!account) {
      return res.status(404).json(
        formatResponse(false, 'Account not found')
      );
    }

    const balanceInfo = await Account.calculateCurrentBalance(account.id);

    res.json(
      formatResponse(true, 'Account balance retrieved successfully', balanceInfo)
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve account balance', null, error.message)
    );
  }
};

const getAccountDetails = async (req, res) => {
  try {
    const customerId = req.customer.id;
    
    const accountDetails = await Account.getAccountWithDetails(customerId);
    if (!accountDetails) {
      return res.status(404).json(
        formatResponse(false, 'Account not found')
      );
    }

    res.json(
      formatResponse(true, 'Account details retrieved successfully', accountDetails)
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve account details', null, error.message)
    );
  }
};

module.exports = {
  createAccount,
  getAccountBalance,
  getAccountDetails
};