const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openId = wxContext.OPENID;
  try {
    const res = await db.collection('users').where({ _openid: openId }).get();
    if (res.data.length === 0) {
      return { code: -1, message: '用户不存在' };
    }
    const user = res.data[0];
    const balances = user.balances || {};
    const currency = event.currency || 'DNP'; // 默认DNP
    const balance = balances[currency] || 0;
    return { code: 0, balance };
  } catch (e) {
    return { code: -1, message: e.message };
  }
};
