const errorHandler = (err, req, res, next) => {
  console.error('API request failed:', req.method, err.name, err.code || '');

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';

  // Customize Mongoose duplicate key error response
  if (err.code === 11000) {
    return res.status(400).json({
      message: 'Duplicate key error. A resource with that value already exists.'
    });
  }

  // Customize Mongoose validation error response
  if (err.name === 'ValidationError') {
    const fields = Object.keys(err.errors).reduce((acc, field) => {
      acc[field] = err.errors[field].message;
      return acc;
    }, {});
    return res.status(400).json({
      message: 'Validation failed',
      errors: fields
    });
  }

  res.status(statusCode).json({
    message: statusCode >= 500 && !err.expose ? 'The service could not complete this request.' : message
  });
};

module.exports = { errorHandler };
