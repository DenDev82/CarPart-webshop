import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { config } from "./config.js";
import partsRoutes from "./routes/parts.js"
import adminRoutes from "./routes/admin.js"

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api', partsRoutes)
app.use('/api/admin', adminRoutes);

await mongoose.connect(config.mongoUri);
console.log("DB connected");

app.listen(config.port , ()=> console.log("Server running on port: " + config.port))