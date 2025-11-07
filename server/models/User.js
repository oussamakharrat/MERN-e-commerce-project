import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: function () { return !this.googleId; },
    unique: true,
    sparse: true,
  },
  password: { type: String, required: function () { return !this.googleId; } },
  googleId: { type: String, unique: true, sparse: true, index: true },
  firstName: { type: String },
  lastName: { type: String },
  profileImage: { type: String },
  address: { type: String },
  isAdmin: { type: Boolean, default: false },
  cart: { type: mongoose.Schema.Types.ObjectId, ref: 'Cart' }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
