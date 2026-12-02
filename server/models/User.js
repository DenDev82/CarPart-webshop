import mongoose from 'mongoose';

// A customer account (role "kupac") or the shop admin (role "admin").
// The password itself is never stored, only a salted hash of it (see services/auth.js).
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passHash: { type: String, required: true },
    role: { type: String, enum: ['kupac', 'admin'], default: 'kupac' },
    name: String,
    phone: String,
    address: String,
    city: String,
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
