const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  openId: { type: String, required: true, unique: true },
  nickname: String,
  avatarUrl: String,
  // balances is a Map of currency symbols to amounts
  balances: {
    type: Map,
    of: Number,
    default: { 'DNP': 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
