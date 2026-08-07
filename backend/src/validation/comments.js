function validateCreateComment(body) {
  if (!body || typeof body.body !== 'string' || body.body.trim() === '') {
    return { valid: false, message: 'Comment body is required and must be a non-empty string' };
  }
  return { valid: true };
}

module.exports = {
  validateCreateComment,
};
