const app = getApp();
const API_BASE = 'http://localhost:3000/api/transaction';

Page({
  data: {
    currencies: ['DNP', 'USD', 'EUR'],
    selectedCurrency: 'DNP',
    toId: '',
    amount: '',
    memo: '',
    history: []
  },

  onLoad() {
    this.loadHistory();
    this.loadBalance();
  },

  onCurrencyChange(e) {
    this.setData({ selectedCurrency: this.data.currencies[e.detail.value] });
  },

  handleTransfer(e) {
    const { toId, amount, memo } = e.detail.value;
    const currency = this.data.selectedCurrency;
    if (!toId || !amount) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '处理中' });
    wx.request({
      url: `${API_BASE}/transfer`,
      method: 'POST',
      header: { 'content-type': 'application/json' },
      data: {
        fromId: app.globalData.userId, // 假设用户ID全局存储
        toId,
        currency,
        amount: Number(amount),
        memo
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.success) {
          wx.showToast({ title: '转账成功' });
          this.loadHistory();
          this.loadBalance();
        } else {
          wx.showToast({ title: res.data.error || '转账失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  loadHistory() {
    wx.request({
      url: `${API_BASE}/history?userId=${app.globalData.userId}`,
      success: (res) => {
        this.setData({ history: res.data.transactions });
      }
    });
  },

  loadBalance() {
    // 可调用单独的balance接口更新显示
  }
});