import mongoose from 'mongoose';

// One tire the shop sells. Filled from the supplier's price list: npm run import-tires -- file.csv
const tireSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // supplier code or EAN barcode
    brand: String, // Michelin
    model: String, // Primacy 4
    width: Number, // 205  \
    profile: Number, // 55  > 205/55 R16
    rim: Number, // 16     /
    season: { type: String, enum: ['ljetne', 'zimske', 'cjelogodisnje'], default: 'ljetne' },
    load: String, // load index, e.g. "91"
    speed: String, // speed index, e.g. "V"
    xl: { type: Boolean, default: false }, // reinforced
    runflat: { type: Boolean, default: false },
    fuel: String, // EU label: rolling resistance A-E
    wet: String, // EU label: wet grip A-E
    noise: Number, // EU label: dB
    price: { type: Number, default: 0 }, // per piece, KM
    stock: { type: Number, default: 0 },
    img: String, // link to a photo
  },
  { timestamps: true }
);

tireSchema.index({ width: 1, profile: 1, rim: 1 });

export const Tire = mongoose.model('Tire', tireSchema);
