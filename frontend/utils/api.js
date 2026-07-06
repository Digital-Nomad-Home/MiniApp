const API_BASE = 'http://localhost:3000/api/transaction';

const transfer = (fromId, toId, currency, amount, memo) => {
  return wx.request({
    url: `${API_BASE}/transfer`,
    method: 'POST',
    data: { fromId, toId, currency, amount, memo }
  });
};

const getHistory = (userId) => {
  return wx.request({
    url: `${API_BASE}/history?userId=${userId}`
  });
};

const getBalance = (userId) => {
  return wx.request({
    url: `${API_BASE}/balance?userId=${userId}`
  });
};

module.exports = { transfer, getHistory, getBalance };