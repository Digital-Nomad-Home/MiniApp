const express = require('express');
const bodyParser = require('body-parser');
const goodsRoutes = require('./routes/goods');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// 静态文件服务（可选，用于前端）
app.use(express.static(path.join(__dirname, 'public')));

// 路由
app.use('/api/goods', goodsRoutes);

// 模拟用户数据（简化）
app.use((req, res, next) => {
  req.currentUser = { id: 'user1', balance: { DNP: 1000 } };
  next();
});

app.listen(PORT, () => {
  console.log(`权益商城服务运行在 http://localhost:${PORT}`);
});