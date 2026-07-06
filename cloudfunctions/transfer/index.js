const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

exports.main = async (event, context) => {
  const { toOpenId, currency, amount, remark } = event;
  const wxContext = cloud.getWXContext();
  const fromOpenId = wxContext.OPENID;

  if (!toOpenId || !currency || !amount || amount <= 0) {
    return { code: -1, message: '参数错误' };
  }

  try {
    // 开启事务
    const result = await db.runTransaction(async (transaction) => {
      // 查询发送者
      const fromRes = await transaction.collection('users').where({ _openid: fromOpenId }).get();
      if (fromRes.data.length === 0) {
        throw new Error('发送者不存在');
      }
      const fromUser = fromRes.data[0];
      const fromBalance = fromUser.balances?.[currency] || 0;
      if (fromBalance < amount) {
        throw new Error('余额不足');
      }

      // 查询接收者
      const toRes = await transaction.collection('users').where({ _openid: toOpenId }).get();
      if (toRes.data.length === 0) {
        throw new Error('接收者不存在');
      }
      const toUser = toRes.data[0];

      // 扣除发送者余额
      await transaction.collection('users').doc(fromUser._id).update({
        data: {
          [`balances.${currency}`]: _.inc(-amount)
        }
      });

      // 增加接收者余额
      await transaction.collection('users').doc(toUser._id).update({
        data: {
          [`balances.${currency}`]: _.inc(amount)
        }
      });

      // 创建交易记录
      const record = {
        fromOpenId,
        toOpenId,
        currency,
        amount,
        remark: remark || '',
        createTime: db.serverDate(),
        type: 'transfer'
      };
      await transaction.collection('transactions').add({ data: record });

      return { code: 0, message: '转账成功', tradeId: record._id };
    });
    return result;
  } catch (e) {
    return { code: -1, message: e.message };
  }
};
