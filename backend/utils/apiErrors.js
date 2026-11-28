const mongoose = require('mongoose');
const { STATUS_CODES } = require('node:http');

// Only messages explicitly written by the application qualify for disclosure.
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function handleApiError(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = 500;
  let message = 'Internal server error';
  if (error instanceof ApiError) {
    status = error.status;
    message = error.message;
  } else if (error instanceof mongoose.Error.ValidationError ||
             error instanceof mongoose.Error.CastError) {
    status = 400;
    message = 'Invalid request data';
  } else if (error.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  } else if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    status = error.status;
    message = STATUS_CODES[status] || 'Invalid request';
  }

  if (status === 500) console.error('Unexpected API error', error.name);
  res.status(status).json({ error: message });
}

module.exports = { ApiError, handleApiError };
