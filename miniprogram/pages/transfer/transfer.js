Page({
  data: {
    currencies: ['DNP', 'OTHER'],
    currencyIndex: 0,
    balance: 0,
    currency: 'DNP',
    result: ''
  },
  onLoad() {
    this.loadBalance();
  },
  async loadBalance() {
    const app = getApp();
    try {
      const res = await wx.cloud.callFunction({
        name: 'getBalance',
        data: {}
      });
      if (res.result.code === 0) {
        this.setData({
          balance: res.result.balance,
          currency: this.data.currencies[this.data.currencyIndex]
        });
      }
    } catch (e) {
      console.error(e);
    }
  },
  onCurrencyChange(e) {
    this.setData({
      currencyIndex: e.detail.value,
      currency: this.data.currencies[e.detail.value]
    });
  },
  async handleTransfer(e) {
    const { toOpenId, amount, remark } = e.detail.value;
    const currency = this.data.currency;
    if (!toOpenId || !amount) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      wx.showToast({ title: '金额无效', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '转账中...' });
    try {
      const res = await wx.cloud.callFunction({
        name: 'transfer',
        data: {
          toOpenId,
          currency,
          amount: parsedAmount,
          remark: remark || ''
        }
      });
      wx.hideLoading();
      if (res.result.code === 0) {
        wx.showToast({ title: '转账成功', icon: 'success' });
        this.setData({ result: '转账成功' });
        this.loadBalance();
      } else {
        wx.showToast({ title: res.result.message, icon: 'none' });
        this.setData({ result: '转账失败：' + res.result.message });
      }
    } catch (e) {
      wx.hideLoading();
      wx.showToast({ title: '网络错误', icon: 'none' });
      this.setData({ result: '网络错误' });
    }
  }
});
