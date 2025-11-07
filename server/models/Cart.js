import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
  // cartId is automatically created as _id by MongoDB
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'OrderItem' }]
}, { timestamps: true });

export const Cart = mongoose.model('Cart', cartSchema);
