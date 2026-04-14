/**
 * Validate email format.
 */
exports.isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

/**
 * Validate password strength (min 6 chars).
 */
exports.isValidPassword = (password) => {
  return typeof password === 'string' && password.length >= 6;
};

/**
 * Sanitize user input — strip HTML tags.
 */
exports.sanitize = (str) => {
  if (typeof str !== 'string') return str;
  return str.replace(/<[^>]*>/g, '').trim();
};

/**
 * Format a date to ISO string safely.
 */
exports.toISO = (date) => {
  try {
    return new Date(date).toISOString();
  } catch {
    return new Date().toISOString();
  }
};
