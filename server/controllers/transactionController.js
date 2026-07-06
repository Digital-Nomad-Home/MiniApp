const User = require('../models/User');
const Transaction = require('../models/Transaction');

// POST /api/transfer
// Body: { fromUserId, toUserId, currency, amount, note }
exports.transfer = async (req, res) => {
  try {
    const { fromUserId, toUserId, currency, amount, note } = req.body;

    // Validate inputs
    if (!fromUserId || !toUserId || !currency || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid parameters' });
    }

    // Check sender balance
    const sender = await User.findById(fromUserId);
    if (!sender) return res.status(404).json({ error: 'Sender not found' });
    if (!sender.balances.has(currency) || sender.balances.get(currency) < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // Check receiver exists
    const receiver = await User.findById(toUserId);
    if (!receiver) return res.status(404).json({ error: 'Receiver not found' });

    // Perform transfer (atomic update using MongoDB transaction in production)
    sender.balances.set(currency, sender.balances.get(currency) - amount);
    await sender.save();

    receiver.balances.set(currency, (receiver.balances.get(currency) || 0) + amount);
    await receiver.save();

    // Create transaction record
    const transaction = new Transaction({
      from: fromUserId,
      to: toUserId,
      currency,
      amount,
      note: note || '',
      timestamp: new Date()
    });
    await transaction.save();

    res.json({ success: true, transaction });
  } catch (err) {
    console.error('Transfer error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/transactions/:userId?currency=xxx
// Get transaction history for a user
exports.getHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const { currency } = req.query;

    let filter = { $or: [{ from: userId }, { to: userId }] };
    if (currency) filter.currency = currency;

    const transactions = await Transaction.find(filter)
      .sort({ timestamp: -1 })
      .limit(50);

    res.json({ transactions });
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
