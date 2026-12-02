import "dotenv/config";

export const config = {
  mongoUri: process.env.MONGO_URI,
  port: process.env.PORT || 4000,
  adminKey: process.env.ADMIN_KEY,
  rapidKey: process.env.RAPIDAPI_KEY,
  rapidHost: process.env.RAPIDAPI_HOST,
  // max REAL RapidAPI calls per day (cache hits don't count). Set it below your plan's limit.
  dailyLimit: Number(process.env.RAPIDAPI_DAILY_LIMIT) || 100,
};
