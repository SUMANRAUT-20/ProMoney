/**
 * Security Headers & Explicit CORS Helper (Phase 3 Rule 6)
 *
 * Sets mandatory defensive headers on API responses:
 * - Content-Security-Policy and Strict-Transport-Security
 * - X-Content-Type-Options: nosniff
 * - X-Frame-Options: DENY
 * - Referrer-Policy: no-referrer
 */

export const REQUIRED_SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
};

export function securityHeaders(_req, res, next) {
  for (const [header, value] of Object.entries(REQUIRED_SECURITY_HEADERS)) {
    res.setHeader(header, value);
  }
  next();
}

export function buildCorsOptions(originEnv = process.env.CLIENT_ORIGIN) {
  const explicitOrigin = originEnv?.trim();
  const fallback = process.env.NODE_ENV === 'production' ? false : 'http://localhost:5173';
  return {
    origin: explicitOrigin && explicitOrigin !== '*' ? explicitOrigin : fallback,
    credentials: true,
  };
}
