const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  balances: { type: Map, of: Number, default: {} } // e.g., { 'DNP': 1000, 'USD': 200 }
});

module.exports = mongoose.model('User', userSchema);