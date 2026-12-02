import "dotenv/config";

// removes spaces, quotes, "https://" and a trailing "/" that are easy to paste by mistake
const clean = v => (v || '').trim().replace(/^["']|["']$/g, '').trim();
const host = v => clean(v).replace(/^https?:\/\//, '').replace(/\/+$/, '');
const url = v => clean(v).replace(/\/+$/, '');
const list = v => clean(v).split(',').map(url).filter(Boolean);

export const config = {
  mongoUri: process.env.MONGO_URI,
  port: process.env.PORT || 4000,
  adminKey: clean(process.env.ADMIN_KEY),

  // secret used to sign login cookies. Long random text; changing it logs everyone out.
  sessionSecret: clean(process.env.SESSION_SECRET),
  // login cookie only over https (on automatically in production)
  secureCookies: process.env.NODE_ENV === 'production' || clean(process.env.COOKIE_SECURE) === '1',

  // the API key: API_KEY (apiprofile.com and others) or RAPIDAPI_KEY (RapidAPI)
  rapidKey: clean(process.env.API_KEY || process.env.RAPIDAPI_KEY),
  rapidHost: host(process.env.RAPIDAPI_HOST),
  // Only if the API is NOT on RapidAPI: its base address,
  // e.g. https://apiprofile.com/gw/automotive-data-api
  apiBaseUrl: url(process.env.API_BASE_URL),
  // the header the key is sent in (RapidAPI: x-rapidapi-key, apiprofile.com: X-Api-Key)
  apiKeyHeader: clean(process.env.API_KEY_HEADER) || 'x-rapidapi-key',

  // max REAL API calls per day (cache hits don't count). Set it at or below your plan's limit.
  dailyLimit: Number(process.env.RAPIDAPI_DAILY_LIMIT) || 100,
  // how long a cached API answer is used before asking the API again.
  // Makes, models and engines almost never change, so this can be long.
  cacheDays: Number(process.env.CACHE_DAYS) || 180,
  // max REAL API calls one visitor (IP address) can cause per hour.
  // A never-seen vehicle costs about 10 calls. Cached pages are always free.
  liveCallsPerIpHour: Number(process.env.LIVE_CALLS_PER_IP_HOUR) || 30,

  // websites allowed to call this API from a browser, comma separated,
  // e.g. https://ams-autodijelovi.ba,https://www.ams-autodijelovi.ba (empty = allow all, for development)
  corsOrigins: list(process.env.CORS_ORIGIN),
  // set TRUST_PROXY=1 when hosted behind a proxy (Render, Railway...), so visitor IPs are correct
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
};
