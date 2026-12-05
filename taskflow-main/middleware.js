function requestLogger(req, res, next) {
  const started = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`));
  next();
}

function notFound(req, res, next) {
  const error = new Error(`Route ${req.method} ${req.originalUrl} was not found.`);
  error.status = 404;
  next(error);
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let message = error.message || 'Internal server error.';
  if (error.name === 'ValidationError' || error.name === 'CastError' || error.type === 'entity.parse.failed') status = 400;
  if (status >= 500) message = process.env.NODE_ENV === 'production' ? 'Internal server error.' : 'The request could not be completed.';
  res.status(status).json({ success: false, message });
}

module.exports = { requestLogger, notFound, errorHandler };
