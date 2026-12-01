import "dotenv/config";

export const config = {
  mongoUri: process.env.MONGO_URI,
  port: process.env.PORT || 4000,
  adminKey: process.env.ADMIN_KEY,
  rapidKey: process.env.RAPIDAPI_KEY,
  rapidHost: process.env.RAPIDAPI_HOST,
};
