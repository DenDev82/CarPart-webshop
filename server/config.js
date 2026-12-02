import "dotenv/config";

// removes spaces, quotes, "https://" and a trailing "/" that are easy to paste by mistake
const clean = v => (v || '').trim().replace(/^["']|["']$/g, '').trim();
const host = v => clean(v).replace(/^https?:\/\//, '').replace(/\/+$/, '');
const url = v => clean(v).replace(/\/+$/, '');

export const config = {
  mongoUri: process.env.MONGO_URI,
  port: process.env.PORT || 4000,
  adminKey: process.env.ADMIN_KEY,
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
};
