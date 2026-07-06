# Digital-Nomad-Home 权益商城

开源悬赏平台的“权益商城”功能，允许用户上架商品/服务，使用 DNP 代币购买。

## 功能

- 用户上架商品（支持自定义代币）
- 浏览商品列表
- 使用代币购买
- 通知卖家（邮件/站内信）

## 技术栈

- 后端: Node.js + Express + MongoDB + Mongoose
- 前端: Vue.js (单页应用)
- 代币: 模拟 DNP 余额

## 运行

1. 安装依赖：`npm install`
2. 启动 MongoDB（默认 localhost:27017）
3. 启动后端：`node server.js`
4. 访问 `http://localhost:3000`

## API 端点

- `GET /api/goods` 获取商品列表
- `POST /api/goods` 上架商品
- `POST /api/goods/:id/buy` 购买商品
- `GET /api/goods/:id` 商品详情
- `GET /api/users/:userId/balance` 查询余额
- `POST /api/users` 创建用户（初始化余额）