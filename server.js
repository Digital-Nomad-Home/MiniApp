require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MongoDB 连接
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/benefits-mall', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('DB connected')).catch(err => console.log(err));

// 用户模型
const userSchema = new mongoose.Schema({
  address: { type: String, required: true, unique: true }, // 钱包地址
  balance: { type: Number, default: 1000 } // DNP 余额
});
const User = mongoose.model('User', userSchema);

// 商品模型
const goodSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  currency: { type: String, default: 'DNP' }, // 代币类型
  available: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
const Good = mongoose.model('Good', goodSchema);

// 订单模型
const orderSchema = new mongoose.Schema({
  good: { type: mongoose.Schema.Types.ObjectId, ref: 'Good', required: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  status: { type: String, default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', orderSchema);

// 创建默认用户（测试用）
app.post('/api/users', async (req, res) => {
  try {
    const { address, balance } = req.body;
    const user = new User({ address, balance: balance || 1000 });
    await user.save();
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 查询用户余额
app.get('/api/users/:address/balance', async (req, res) => {
  try {
    const user = await User.findOne({ address: req.params.address });
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: { address: user.address, balance: user.balance } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取商品列表
app.get('/api/goods', async (req, res) => {
  try {
    const goods = await Good.find({ available: true }).populate('seller', 'address');
    res.json({ success: true, data: goods });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 获取单个商品
app.get('/api/goods/:id', async (req, res) => {
  try {
    const good = await Good.findById(req.params.id).populate('seller', 'address');
    if (!good) return res.status(404).json({ success: false, error: 'Good not found' });
    res.json({ success: true, data: good });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 上架商品
app.post('/api/goods', async (req, res) => {
  try {
    const { sellerAddress, title, description, price, currency } = req.body;
    const seller = await User.findOne({ address: sellerAddress });
    if (!seller) return res.status(400).json({ success: false, error: 'Seller not found' });
    const good = new Good({
      seller: seller._id,
      title,
      description,
      price,
      currency: currency || 'DNP'
    });
    await good.save();
    res.json({ success: true, data: good });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 购买商品
app.post('/api/goods/:id/buy', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const good = await Good.findById(req.params.id).session(session);
    if (!good) throw new Error('Good not found');
    if (!good.available) throw new Error('Good not available');

    const buyer = await User.findOne({ address: req.body.buyerAddress }).session(session);
    if (!buyer) throw new Error('Buyer not found');

    if (buyer.balance < good.price) throw new Error('Insufficient balance');

    // 扣款
    buyer.balance -= good.price;
    await buyer.save({ session });

    // 增加卖家余额（假设同币种）
    const seller = await User.findById(good.seller).session(session);
    seller.balance += good.price;
    await seller.save({ session });

    // 标记商品为已售出（若一次性商品）
    good.available = false;
    await good.save({ session });

    // 创建订单
    const order = new Order({
      good: good._id,
      buyer: buyer._id,
      amount: good.price,
      status: 'completed'
    });
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    // 通知卖家（模拟）
    console.log(`Notification to seller ${seller.address}: Product ${good.title} has been purchased`);

    res.json({ success: true, data: { order, newBalance: buyer.balance } });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(400).json({ success: false, error: err.message });
  }
});

// 静态文件服务（前端）
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));