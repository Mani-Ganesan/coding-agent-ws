const { VALID_STATUSES } = require('../models/issue');

function validateCreateIssue(body) {
  if (!body || typeof body.title !== 'string' || body.title.trim() === '') {
    return { valid: false, message: 'Title is required and must be a non-empty string' };
  }
  return { valid: true };
}

function validateStatusUpdate(body) {
  if (!body || typeof body.status !== 'string') {
    return { valid: false, message: 'Status is required and must be a string' };
  }
  if (!VALID_STATUSES.includes(body.status)) {
    return { valid: false, message: `Status must be one of: ${VALID_STATUSES.join(', ')}` };
  }
  return { valid: true };
}

function validateStatusFilter(status) {
  if (status && !VALID_STATUSES.includes(status)) {
    return { valid: false, message: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(', ')}` };
  }
  return { valid: true };
}

module.exports = {
  validateCreateIssue,
  validateStatusUpdate,
  validateStatusFilter,
};
