import mongoose from 'mongoose';

// One document per day: { day: '2026-12-02', calls: 37 }
// Counts only REAL API calls (cache hits are free and not counted).
const schema = new mongoose.Schema({
  day: { type: String, unique: true },
  calls: { type: Number, default: 0 },
});

export const ApiUsage = mongoose.model('ApiUsage', schema);
