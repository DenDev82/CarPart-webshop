// Makes an existing account the shop admin (the account must first be registered on the website).
//   npm run make-admin -- vas@email.com
//   npm run make-admin -- vas@email.com --remove     (back to a normal customer)
import mongoose from 'mongoose';
import { config } from '../config.js';
import { User } from '../models/User.js';

const email = (process.argv[2] || '').trim().toLowerCase();
const remove = process.argv.includes('--remove');
if (!email.includes('@')) {
  console.error('Usage: npm run make-admin -- your@email.com');
  process.exit(1);
}

await mongoose.connect(config.mongoUri);
const user = await User.findOneAndUpdate({ email }, { $set: { role: remove ? 'kupac' : 'admin' } }, { new: true });
if (!user) console.log(`No account with ${email}. Register it on the website first (Prijava -> Registracija).`);
else console.log(`${user.email} is now: ${user.role === 'admin' ? 'ADMIN' : 'customer'}. Log out and in again on the website.`);
const admins = await User.find({ role: 'admin' }, { email: 1 }).lean();
console.log('Admins:', admins.map(a => a.email).join(', ') || 'none');
await mongoose.disconnect();
