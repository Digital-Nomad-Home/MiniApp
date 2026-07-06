# 交易功能实现摘要

## 后端
- **交易控制器** (`server/controllers/transactionController.js`): 包含 `transfer` 和 `getHistory` 两个API。`transfer` 验证发送方余额、原子更新双方余额、创建交易记录；`getHistory` 按用户和可选币种查询历史。
- **用户模型** (`server/models/User.js`): 使用Map字段存储各币种余额，默认包含DNP。
- **交易模型** (`server/models/Transaction.js`): 记录from、to、币种、金额、备注和时间戳。

## 前端 (微信小程序)
- **转账页面** (`client/pages/transfer/`): 包含表单选择收款人、币种、数量、备注，调用后端API完成转账。

## 关键设计点
- 支持多币种：通过Map或对象存储，API中指定currency。
- 账本平衡：使用数据库事务（生产环境建议MongoDB事务或两阶段提交）。
- 可追溯：每条交易记录包含完整字段，并提供历史查询接口。
- 入口便捷：可在个人主页添加“转账”按钮跳转至该页面。

## 部署注意事项
- 确保微信小程序已配置合法域名。
- 生产环境需添加转账频率限制、重复提交防护等。
- 余额更新建议使用 `findOneAndUpdate` + 原子操作避免并发问题。