const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, '..', 'models', 'db.json');

function readDB() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { goods: [], orders: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// 获取商品列表
router.get('/', (req, res) => {
  const db = readDB();
  res.json(db.goods.filter(g => g.status === 'active'));
});

// 上架商品（个人或币发行人）
router.post('/', (req, res) => {
  const { name, description, price, type, sellerId, sellerName } = req.body;
  if (!name || !price || !type || !sellerId) {
    return res.status(400).json({ error: '缺少必填字段: name, price, type, sellerId' });
  }
  const newGood = {
    id: uuidv4(),
    name,
    description: description || '',
    price: { amount: price.amount, currency: price.currency || 'DNP' },
    type, // 'physical' 或 'service'
    sellerId,
    sellerName: sellerName || '未知卖家',
    status: 'active',
    createdAt: new Date().toISOString()
  };
  const db = readDB();
  db.goods.push(newGood);
  writeDB(db);
  res.status(201).json(newGood);
});

// 购买商品
router.post('/:id/purchase', (req, res) => {
  const { id } = req.params;
  const user = req.currentUser;
  const db = readDB();
  const good = db.goods.find(g => g.id === id && g.status === 'active');
  if (!good) {
    return res.status(404).json({ error: '商品不存在或已下架' });
  }
  const currency = good.price.currency;
  const amount = good.price.amount;
  // 检查用户余额（简化：假设用户有一个包含各种币余额的对象）
  if (!user.balance[currency] || user.balance[currency] < amount) {
    return res.status(400).json({ error: `${currency}余额不足` });
  }
  // 扣除代币
  user.balance[currency] -= amount;
  // 创建订单
  const order = {
    id: uuidv4(),
    goodId: good.id,
    goodName: good.name,
    buyerId: user.id,
    sellerId: good.sellerId,
    price: { amount, currency },
    status: 'paid',
    createdAt: new Date().toISOString()
  };
  db.orders.push(order);
  // 通知卖家（模拟：打印日志）
  console.log(`[通知] 卖家 ${good.sellerName} (${good.sellerId}): 您的商品 ${good.name} 已被购买，请发货/履约。`);
  writeDB(db);
  res.json({ order, newBalance: user.balance });
});

module.exports = router;