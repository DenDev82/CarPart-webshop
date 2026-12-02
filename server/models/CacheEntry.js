import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  key: { type: String, unique: true },
  data: mongoose.Schema.Types.Mixed,
  fetchedAt: { type: Date, default: Date.now },
});

export const CacheEntry = mongoose.model('CacheEntry', schema);