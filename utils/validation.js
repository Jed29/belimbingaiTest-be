const Joi = require('joi');

const customerRegisterSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

const customerLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const accountCreateSchema = Joi.object({
  deposit_type_id: Joi.number().integer().min(1).required()
});

const transactionSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
  transaction_date: Joi.date().iso().required()
});

const validateInput = (schema, data) => {
  const { error, value } = schema.validate(data);
  if (error) {
    throw new Error(error.details[0].message);
  }
  return value;
};

module.exports = {
  customerRegisterSchema,
  customerLoginSchema,
  accountCreateSchema,
  transactionSchema,
  validateInput
};