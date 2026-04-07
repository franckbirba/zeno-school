/**
 * Send a standardized error response
 * @param {Response} res - Express response object
 * @param {number} status - HTTP status code
 * @param {string} message - Error message
 * @param {object} [details] - Optional error details (only included in non-production)
 */
export function sendError(res, status, message, details = null) {
  const response = { success: false, error: { message } };
  if (details && process.env.NODE_ENV !== 'production') {
    response.error.details = details;
  }
  return res.status(status).json(response);
}

export function notFound(res, entity = 'Resource') {
  return sendError(res, 404, `${entity} non trouvé`);
}

export function serverError(res, error) {
  console.error(error);
  return sendError(res, 500, 'Erreur serveur interne', error.message);
}
