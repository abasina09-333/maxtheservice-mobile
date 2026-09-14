const { getDefaultConfig } = require('expo/metro-config');
const https = require('https');

const config = getDefaultConfig(__dirname);

const originalEnhanceMiddleware = config.server?.enhanceMiddleware;
config.server = config.server || {};
config.server.enhanceMiddleware = (middleware, server) => {
  if (originalEnhanceMiddleware) {
    middleware = originalEnhanceMiddleware(middleware, server);
  }

  return (req, res, next) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', '*');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.statusCode = 200;
      res.end();
      return;
    }

    // Proxy /api-proxy/* requests
    if (req.url.startsWith('/api-proxy/')) {
      const targetPath = req.url.replace('/api-proxy', '');

      // Special handling for /login: convert 302 redirect into 200 JSON to prevent browser cross-origin redirect error
      if (targetPath.startsWith('/login') && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
          const options = {
            hostname: 'www.maxtheservice.com',
            port: 443,
            path: '/login',
            method: 'POST',
            headers: {
              'Content-Type': req.headers['content-type'] || 'application/x-www-form-urlencoded',
              'Content-Length': Buffer.byteLength(body),
              'host': 'www.maxtheservice.com',
              'origin': 'https://www.maxtheservice.com',
              'referer': 'https://www.maxtheservice.com/login',
            },
          };

          const proxyReq = https.request(options, proxyRes => {
            const location = proxyRes.headers['location'] || '';
            const setCookies = proxyRes.headers['set-cookie'] || [];
            const cookieStr = Array.isArray(setCookies) ? setCookies.join('; ') : setCookies;
            const jsessionMatch = cookieStr.match(/JSESSIONID=[^;]+/);
            const jsessionId = jsessionMatch ? jsessionMatch[0] : '';

            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Credentials', 'true');
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', '*');
            res.setHeader('Content-Type', 'application/json');

            if (location.includes('error=true') || location.includes('login?error')) {
              res.statusCode = 401;
              res.end(JSON.stringify({ success: false, error: 'Invalid username or password.' }));
            } else {
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true, location, cookie: jsessionId }));
            }
          });

          proxyReq.on('error', err => {
            res.statusCode = 502;
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(JSON.stringify({ success: false, error: err.message }));
          });

          proxyReq.write(body);
          proxyReq.end();
        });
        return;
      }

      // Generic proxy for all other requests (GET, POST, etc.)
      const options = {
        hostname: 'www.maxtheservice.com',
        port: 443,
        path: targetPath,
        method: req.method,
        headers: {
          ...req.headers,
          host: 'www.maxtheservice.com',
          origin: 'https://www.maxtheservice.com',
          referer: 'https://www.maxtheservice.com/login',
        },
      };

      const proxyReq = https.request(options, proxyRes => {
        const headers = { ...proxyRes.headers };
        headers['access-control-allow-origin'] = '*';
        headers['access-control-allow-credentials'] = 'true';
        headers['access-control-allow-methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
        headers['access-control-allow-headers'] = '*';

        // If backend returns 302, don't redirect browser to external URL
        if (proxyRes.statusCode === 302) {
          headers['location'] = '#';
        }

        res.writeHead(proxyRes.statusCode, headers);
        proxyRes.pipe(res);
      });

      proxyReq.on('error', err => {
        res.statusCode = 502;
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(JSON.stringify({ error: 'Proxy error', message: err.message }));
      });

      req.pipe(proxyReq);
      return;
    }

    return middleware(req, res, next);
  };
};

module.exports = config;
