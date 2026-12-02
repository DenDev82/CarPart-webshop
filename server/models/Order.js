import mongoose from 'mongoose';

// One order from the checkout. Prices are copied in at the moment of ordering,
// so changing a part's price later does not change old orders.
const itemSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['part', 'tire'] },
    ref: String, // the part's or tire's _id
    name: String,
    brand: String,
    partNo: String,
    price: Number, // per piece, KM
    qty: Number,
  },
  { _id: false }
);

export const ORDER_STATUSES = ['nova', 'potvrdjena', 'poslana', 'zavrsena', 'otkazana'];

const orderSchema = new mongoose.Schema(
  {
    number: { type: String, unique: true }, // e.g. AMS-241202-4831
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // empty for guest orders
    customer: { name: String, phone: String, email: String, address: String, city: String, note: String },
    items: [itemSchema],
    total: Number,
    payment: { type: String, enum: ['pouzece', 'kartica'], default: 'pouzece' }, // kartica = Monri, later
    status: { type: String, enum: ORDER_STATUSES, default: 'nova' },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
