const https = require('https');
const { URL } = require('url');

const DEFAULT_ENDPOINT = 'https://business-api.tiktok.com/open_api/v1.3/event/track/';
const DEFAULT_PIXEL_ID = 'D5S3J0RC77U7EB9GRFC0';

function parseCookies(cookieHeader = '') {
  return cookieHeader.split(';').reduce((acc, part) => {
    const [key, ...rest] = part.trim().split('=');
    if (!key) return acc;
    acc[key] = decodeURIComponent(rest.join('='));
    return acc;
  }, {});
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket && req.socket.remoteAddress ? req.socket.remoteAddress : '';
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

module.exports = async function tiktokEvents(req, res, next) {
  if (req.method !== 'POST') return next();
  if (!req.url || !req.url.startsWith('/events')) return next();

  const token = process.env.TIKTOK_EVENTS_TOKEN;
  if (!token) {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    const raw = await readBody(req);
    const body = raw ? JSON.parse(raw) : {};
    const now = Math.floor(Date.now() / 1000);
    const cookies = parseCookies(req.headers.cookie || '');

    const basePayload = body.payload || {
      pixel_code: process.env.TIKTOK_PIXEL_ID || DEFAULT_PIXEL_ID,
      event: body.event,
      event_id: body.event_id,
      timestamp: body.timestamp || now,
      url: body.url,
      properties: body.properties || {}
    };

    const user = basePayload.user || body.user || {};
    if (!user.ip) user.ip = getClientIp(req);
    if (!user.user_agent) user.user_agent = req.headers['user-agent'] || '';
    if (!user.ttp && cookies.ttp) user.ttp = cookies.ttp;
    if (body.callback && !user.callback) user.callback = body.callback;
    basePayload.user = user;

    if (!basePayload.pixel_code) {
      basePayload.pixel_code = process.env.TIKTOK_PIXEL_ID || DEFAULT_PIXEL_ID;
    }
    if (!basePayload.timestamp) {
      basePayload.timestamp = now;
    }
    if (body.test_event_code) {
      basePayload.test_event_code = body.test_event_code;
    }

    const endpoint = new URL(process.env.TIKTOK_EVENTS_ENDPOINT || DEFAULT_ENDPOINT);
    const payloadJson = JSON.stringify(basePayload);

    const options = {
      method: 'POST',
      hostname: endpoint.hostname,
      path: endpoint.pathname,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payloadJson),
        'Access-Token': token
      }
    };

    const proxyReq = https.request(options, proxyRes => {
      let responseData = '';
      proxyRes.on('data', chunk => (responseData += chunk));
      proxyRes.on('end', () => {
        res.statusCode = proxyRes.statusCode || 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(responseData || '{}');
      });
    });

    proxyReq.on('error', err => {
      res.statusCode = 502;
      res.end(JSON.stringify({ error: 'Upstream error', detail: err.message }));
    });

    proxyReq.write(payloadJson);
    proxyReq.end();
  } catch (err) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid request', detail: err.message }));
  }
};
