const { formatResponse } = require('../utils/helpers');

const errorHandler = (err, req, res, next) => {
  if (err.code === '23505') {
    return res.status(400).json(
      formatResponse(false, 'Resource already exists (duplicate entry)')
    );
  }

  if (err.code === '23503') {
    return res.status(400).json(
      formatResponse(false, 'Referenced resource does not exist')
    );
  }

  if (err.code === '23514') {
    return res.status(400).json(
      formatResponse(false, 'Data validation failed')
    );
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json(
      formatResponse(false, 'Validation failed', null, err.message)
    );
  }

  res.status(500).json(
    formatResponse(false, 'Internal server error', null, 
      process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    )
  );
};

const notFound = (req, res) => {
  res.status(404).json(
    formatResponse(false, `Route ${req.originalUrl} not found`)
  );
};

module.exports = { errorHandler, notFound };