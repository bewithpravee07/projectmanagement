function createErrorResponse(success, error, statusCode) {
  return {
    success,
    error: {
      message: error.message || 'Internal Server Error',
      code: error.code || 'INTERNAL_ERROR',
      ...(error.errors && { details: error.errors }),
    },
  };
}

export function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  if (err.errors) {
    const response = createErrorResponse(false, {
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      errors: err.errors,
    }, err.statusCode || 400);
    return res.status(err.statusCode || 400).json(response);
  }

  if (err.statusCode === 404) {
    const response = createErrorResponse(false, {
      message: err.message || 'Resource not found',
      code: 'NOT_FOUND',
    }, 404);
    return res.status(404).json(response);
  }

  if (err.name === 'SyntaxError' && err.status === 400 && 'body' in err) {
    const response = createErrorResponse(false, {
      message: 'Invalid JSON payload',
      code: 'INVALID_JSON',
    }, 400);
    return res.status(400).json(response);
  }

  if (err.statusCode && err.statusCode < 500) {
    const response = createErrorResponse(false, {
      message: err.message || 'Bad Request',
      code: err.code || 'BAD_REQUEST',
    }, err.statusCode);
    return res.status(err.statusCode).json(response);
  }

  const response = createErrorResponse(false, {
    message: err.message || 'Internal Server Error',
    code: 'INTERNAL_ERROR',
  }, 500);

  res.status(500).json(response);
}

export function notFoundHandler(req, res) {
  const response = createErrorResponse(false, {
    message: `Route ${req.method} ${req.path} not found`,
    code: 'ROUTE_NOT_FOUND',
  }, 404);
  res.status(404).json(response);
}