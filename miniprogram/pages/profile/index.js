const { DEMO_USERS } = require('../../utils/schema');
const store = require('../../utils/store');

Page({
  data: { user: null, counts: { pending: 0, mine: 0, collab: 0 } },
  onShow() {
    const user = store.getCurrentUser();
    if (!user) return;
    const orders = store.getState().orders;
    const pendingCnt = store.getPendingApprovals(user).length;
    this.setData({
      user,
      counts: {
        pending: pendingCnt,
        mine: orders.filter((o) => o.submitterId === user.id || o.submitter === user.name).length,
        collab: orders.filter((o) => (o.collaborators || []).includes(user.name)).length
      }
    });
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3, pendingCount: pendingCnt });
    }
  },
  onSwitchRole() {
    wx.showActionSheet({
      itemList: DEMO_USERS.map((u) => `${u.name} · ${u.role}`),
      success: (res) => {
        const u = DEMO_USERS[res.tapIndex];
        if (u) {
          store.login(u.id);
          wx.showToast({ title: `已切换：${u.name}`, icon: 'none' });
          this.onShow();
        }
      }
    });
  },
  onGoApproval() { wx.switchTab({ url: '/pages/approval/index' }); },
  onGoOrders(e) {
    getApp().globalData.ordersFilter = e.currentTarget.dataset.filter || 'all';
    wx.switchTab({ url: '/pages/orders/index' });
  },
  onGoStats() { wx.navigateTo({ url: '/pages/stats/index' }); },
  onReset() {
    store.resetDemoData();
    wx.showToast({ title: '已恢复初始数据', icon: 'success' });
    this.onShow();
  },
  onLogout() {
    store.logout();
    wx.reLaunch({ url: '/pages/login/index' });
  }
});
