// Handles requests that matched no route.
const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Central error handler: every thrown or forwarded error ends up here.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Mongoose schema validation failed
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    });
  }

  // Malformed ObjectId, e.g. /api/issues/abc
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  // Bad JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }

  // Anything else: log it, but never leak internals to the client.
  if (process.env.NODE_ENV !== 'test') console.error(err);
  const status = err.status || 500;
  res.status(status).json({ message: status === 500 ? 'Something went wrong on the server' : err.message });
};

module.exports = { notFound, errorHandler };
