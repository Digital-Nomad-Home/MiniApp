# 权益商城 (Equity Mall)

## 简介
为数字游民社区提供代币兑换商品/服务的平台。

## 功能
- 浏览商品
- 上架商品（个人或币发行人）
- 购买商品（扣除代币，通知卖家）

## 启动
```bash
npm install
npm start
```

## API 文档
- `GET /api/goods` - 获取商品列表
- `POST /api/goods` - 上架商品（body: name, description, price: {amount, currency}, type, sellerId, sellerName）
- `POST /api/goods/:id/purchase` - 购买商品（需在请求头模拟用户）

## 技术栈
- Node.js
- Express
- 文件数据库（JSON）