// server/utils/responseFormatter.js
const successResponse = (data = null, message = 'Success', statusCode = 200) => ({
  status: 'success',
  statusCode,
  message,
  data,        // ← DATA IS NOW FIRST PARAMETER
});

const errorResponse = (message = 'An error occurred', errors = null, statusCode = 500) => ({
  status: 'error',
  statusCode,
  message,
  errors,
});

module.exports = { successResponse, errorResponse };