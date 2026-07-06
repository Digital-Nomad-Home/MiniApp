const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.transfer = async (req, res) => {
  const { fromId, toId, currency, amount, memo } = req.body;

  if (!fromId || !toId || !currency || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Missing or invalid parameters' });
  }

  try {
    const fromUser = await User.findById(fromId);
    const toUser = await User.findById(toId);

    if (!fromUser || !toUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const fromBalance = fromUser.balances.get(currency) || 0;
    if (fromBalance < amount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    // atomic update
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
      await User.updateOne(
        { _id: fromId, [`balances.${currency}`]: { $gte: amount } },
        { $inc: { [`balances.${currency}`]: -amount } },
        { session }
      );
      await User.updateOne(
        { _id: toId },
        { $inc: { [`balances.${currency}`]: amount } },
        { session }
      );
      const transaction = await Transaction.create([{
        from: fromId,
        to: toId,
        currency,
        amount,
        memo
      }], { session });
      await session.commitTransaction();
      res.status(201).json({ success: true, transaction: transaction[0] });
    } catch (err) {
      await session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getHistory = async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'userId required' });

  try {
    const transactions = await Transaction.find({
      $or: [{ from: userId }, { to: userId }]
    }).sort({ timestamp: -1 }).limit(100);
    res.json({ transactions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getBalance = async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'userId required' });

  try {
    const user = await User.findById(userId).select('balances');
    if (!user) return res.status(404).json({ error: 'User not found' });
    const balances = {};
    for (const [currency, amount] of user.balances) {
      balances[currency] = amount;
    }
    res.json({ balances });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};