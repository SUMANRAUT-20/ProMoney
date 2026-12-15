import { STATUS_CODES } from 'node:http';

/**
 * Global Error Handler Middleware
 * Author: Arpan
 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const statusCode = err.status || err.statusCode || 500;
  const statusMessage = STATUS_CODES[statusCode] || 'Internal Server Error';
  console.error('[API error]', req.method, statusCode);
  res.status(statusCode).json({
    error: process.env.NODE_ENV === 'production' ? statusMessage : err.message || statusMessage,
    status: statusCode
  });
}
