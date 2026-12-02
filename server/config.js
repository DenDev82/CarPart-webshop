import "dotenv/config";

export const config = {
  mongoUri: process.env.MONGO_URI,
  port: process.env.PORT || 4000,
  adminKey: process.env.ADMIN_KEY,
  rapidKey: process.env.RAPIDAPI_KEY,
  rapidHost: process.env.RAPIDAPI_HOST,
  // Only if the API is NOT on RapidAPI: its full base address, e.g. https://api.example.com
  apiBaseUrl: process.env.API_BASE_URL,
  // the header the key is sent in (RapidAPI uses x-rapidapi-key)
  apiKeyHeader: process.env.API_KEY_HEADER || 'x-rapidapi-key',
  // max REAL API calls per day (cache hits don't count). Set it at or below your plan's limit.
  dailyLimit: Number(process.env.RAPIDAPI_DAILY_LIMIT) || 100,
};
