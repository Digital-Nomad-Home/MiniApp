const app = getApp();

Page({
  data: {
    currencies: ['DNP', 'USDT'],
    currencyIndex: 0,
  },

  onLoad() {
    // Optionally fetch user balances
  },

  onCurrencyChange(e) {
    this.setData({ currencyIndex: e.detail.value });
  },

  onTransfer(e) {
    const { toUserId, amount, note } = e.detail.value;
    const currency = this.data.currencies[this.data.currencyIndex];

    if (!toUserId || !amount) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '转账中...' });
    wx.request({
      url: `${app.globalData.baseUrl}/api/transfer`,
      method: 'POST',
      data: {
        fromUserId: app.globalData.userId,
        toUserId,
        currency,
        amount: parseFloat(amount),
        note: note || ''
      },
      success(res) {
        wx.hideLoading();
        if (res.data.success) {
          wx.showToast({ title: '转账成功', icon: 'success' });
          // Optionally navigate back or refresh balance
          wx.navigateBack();
        } else {
          wx.showToast({ title: res.data.error || '转账失败', icon: 'none' });
        }
      },
      fail() {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  }
});
