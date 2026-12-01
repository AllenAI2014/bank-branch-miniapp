const { DEMO_USERS } = require('../../utils/schema');
const store = require('../../utils/store');

Page({
  data: {
    account: 'YH01028',
    password: '123456',
    users: DEMO_USERS
  },
  onLoad() {
    if (store.getCurrentUser()) {
      wx.switchTab({ url: '/pages/home/index' });
    }
  },
  onAccount(e) { this.setData({ account: e.detail.value }); },
  onPassword(e) { this.setData({ password: e.detail.value }); },
  onSubmitLogin() {
    const clean = (this.data.account || '').trim().toLowerCase();
    const user = DEMO_USERS.find((u) => u.empNo.toLowerCase() === clean || u.phone === clean || u.name === this.data.account.trim());
    if (!user) {
      wx.showToast({ title: '未找到该工号，可点下方快捷登录', icon: 'none' });
      return;
    }
    if (this.data.password && this.data.password !== user.password) {
      wx.showToast({ title: '演示密码为 123456', icon: 'none' });
      return;
    }
    this.enterApp(user);
  },
  onWechatLogin() {
    this.enterApp(DEMO_USERS[0]);
  },
  onQuickRole(e) {
    const u = DEMO_USERS.find((item) => item.id === e.currentTarget.dataset.id);
    if (u) this.enterApp(u);
  },
  enterApp(user) {
    store.login(user.id);
    wx.showToast({ title: `欢迎，${user.name}`, icon: 'success' });
    setTimeout(() => {
      wx.switchTab({ url: '/pages/home/index' });
    }, 350);
  }
});
