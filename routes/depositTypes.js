const express = require('express');
const router = express.Router();
const { 
  getAllDepositTypes, 
  getDepositTypeById, 
  getDepositTypesWithStats 
} = require('../controllers/depositTypeController');

router.get('/', getAllDepositTypes);

router.get('/stats', getDepositTypesWithStats);

router.get('/:id', getDepositTypeById);

module.exports = router;