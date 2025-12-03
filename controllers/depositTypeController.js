const DepositType = require('../models/DepositType');
const { formatResponse } = require('../utils/helpers');

const getAllDepositTypes = async (req, res) => {
  try {
    const depositTypes = await DepositType.getAll();

    res.json(
      formatResponse(true, 'Deposit types retrieved successfully', depositTypes)
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve deposit types', null, error.message)
    );
  }
};

const getDepositTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    const depositType = await DepositType.findById(id);

    if (!depositType) {
      return res.status(404).json(
        formatResponse(false, 'Deposit type not found')
      );
    }

    res.json(
      formatResponse(true, 'Deposit type retrieved successfully', depositType)
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve deposit type', null, error.message)
    );
  }
};

const getDepositTypesWithStats = async (req, res) => {
  try {
    const depositTypesWithStats = await DepositType.getDepositTypeWithAccounts();

    res.json(
      formatResponse(true, 'Deposit types with statistics retrieved successfully', depositTypesWithStats)
    );
  } catch (error) {
    res.status(500).json(
      formatResponse(false, 'Failed to retrieve deposit types statistics', null, error.message)
    );
  }
};

module.exports = {
  getAllDepositTypes,
  getDepositTypeById,
  getDepositTypesWithStats
};