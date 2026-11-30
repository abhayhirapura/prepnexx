function frontendOrigin() {
  const configured = process.env.FRONTEND_URL?.trim();
  if (!configured && process.env.NODE_ENV !== 'production') return 'http://localhost:3000';
  if (!configured) throw new Error('FRONTEND_URL is required in production.');
  const url = new URL(configured);
  const protocolAllowed = url.protocol === 'https:' ||
    (process.env.NODE_ENV !== 'production' && url.protocol === 'http:');
  if (!protocolAllowed || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('FRONTEND_URL must be an HTTPS origin in production.');
  }
  return url.origin;
}

module.exports = { frontendOrigin };
