const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Proxy API requests to the FastAPI backend running on port 8000
  // This is the primary backend for authentication and API endpoints
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
      logLevel: 'debug',
      timeout: 30000, // 30 second timeout
      proxyTimeout: 30000, // 30 second proxy timeout
      onError: (err, req, res) => {
        console.error('Proxy error for /api:', err);
        if (!res.headersSent) {
          res.status(504).json({ 
            detail: 'Gateway timeout - backend server not responding',
            message: 'The authentication server is not responding. Please try again later.'
          });
        }
      }
    })
  );

  // Proxy medical case endpoints
  app.use(
    '/medical-case',
    createProxyMiddleware({
      target: 'http://127.0.0.1:8000/medical-case',
      changeOrigin: true,
      pathRewrite: {
        '^/medical-case': '' // remove the prefix since target already includes it
      },
      logLevel: 'debug',
      onProxyReq: (proxyReq, req, res) => {
        console.log('Proxying medical-case request:', req.method, req.url, '->', proxyReq.path);
      },
      onError: (err, req, res) => {
        console.error('Proxy error for medical-case:', err);
      }
    })
  );

  // Proxy agent team endpoints
  app.use(
    '/agent-team',
    createProxyMiddleware({
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
    })
  );

  // Proxy doctor endpoints
  app.use(
    '/doctor',
    createProxyMiddleware({
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
    })
  );

  // Proxy medical cases list endpoint
  app.use(
    '/medical-cases',
    createProxyMiddleware({
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
    })
  );
};