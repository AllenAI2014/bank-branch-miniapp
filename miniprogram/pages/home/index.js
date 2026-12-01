const { WORK_ORDER_ORDER, WORK_ORDER_TYPES, STATUS_META, DEMO_USERS } = require('../../utils/schema');
const store = require('../../utils/store');

Page({
  data: {
    user: null,
    greeting: '您好',
    aiText: '',
    recording: false,
    myPendingCount: 0,
    metrics: { pending: 0, processing: 0, monthDone: 0, timelyRate: 98.5 },
    bizList: WORK_ORDER_ORDER.map((k) => WORK_ORDER_TYPES[k]),
    quickPrompts: [
      { label: '拜访客户外出', text: WORK_ORDER_TYPES.wc.samplePrompt },
      { label: '申领打印纸耗材', text: WORK_ORDER_TYPES.mr.samplePrompt },
      { label: '叫号机故障报修', text: WORK_ORDER_TYPES.dr.samplePrompt },
      { label: '合同章外带审批', text: WORK_ORDER_TYPES.seal.samplePrompt }
    ],
    recentOrders: []
  },
  onShow() {
    const user = store.getCurrentUser();
    if (!user) {
      wx.reLaunch({ url: '/pages/login/index' });
      return;
    }
    const h = new Date().getHours();
    const greeting = h < 11 ? '上午好' : h < 14 ? '中午好' : h < 18 ? '下午好' : '晚上好';
    const st = store.getState();
    const orders = st.orders;
    const pending = orders.filter((o) => o.status === 'pending').length;
    const processing = orders.filter((o) => o.status === 'processing').length;
    const done = orders.filter((o) => o.status === 'done' || o.status === 'approved').length;
    const myPendingCount = store.getPendingApprovals(user).length;

    const recentOrders = orders.slice(0, 4).map((o) => {
      const t = WORK_ORDER_TYPES[o.type] || {};
      const s = STATUS_META[o.status] || STATUS_META.pending;
      return Object.assign({}, o, {
        typeName: t.name || o.type,
        typeAccent: t.accent || '#1E437A',
        typeBg: t.accentBg || '#EDF3FC',
        statusLabel: s.label,
        statusColor: s.color,
        statusBg: s.bg
      });
    });

    this.setData({
      user,
      greeting,
      myPendingCount,
      metrics: { pending, processing, monthDone: done + 44, timelyRate: 98.5 },
      recentOrders
    });

    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0, pendingCount: myPendingCount });
    }
  },
  onAiInput(e) { this.setData({ aiText: e.detail.value }); },
  onLaunchAi() {
    const app = getApp();
    app.globalData.aiInitialText = (this.data.aiText || '').trim();
    this.setData({ aiText: '' });
    wx.navigateTo({ url: '/pages/ai-chat/index' });
  },
  onOpenAiPage() {
    getApp().globalData.aiInitialText = '';
    wx.navigateTo({ url: '/pages/ai-chat/index' });
  },
  onTapPrompt(e) {
    getApp().globalData.aiInitialText = e.currentTarget.dataset.text;
    wx.navigateTo({ url: '/pages/ai-chat/index' });
  },
  onStartVoice() {
    this.setData({ recording: true });
    try {
      const rm = wx.getRecorderManager();
      rm.start({ format: 'mp3', duration: 15000 });
    } catch (e) {}
  },
  onStopVoice() {
    this.setData({ recording: false });
    try { wx.getRecorderManager().stop(); } catch (e) {}
  },
  onTapVoiceDemo() {
    const samples = WORK_ORDER_ORDER.map((k) => WORK_ORDER_TYPES[k].shortName);
    wx.showActionSheet({
      itemList: samples.slice(0, 6).map((s) => `语音情景：${s}`),
      success: (res) => {
        const key = WORK_ORDER_ORDER[res.tapIndex];
        getApp().globalData.aiInitialText = WORK_ORDER_TYPES[key].samplePrompt;
        wx.navigateTo({ url: '/pages/ai-chat/index' });
      }
    });
  },
  onSwitchRole() {
    wx.showActionSheet({
      itemList: DEMO_USERS.map((u) => `${u.name} · ${u.role}`),
      success: (res) => {
        const picked = DEMO_USERS[res.tapIndex];
        if (picked) {
          store.login(picked.id);
          wx.showToast({ title: `已切换：${picked.name}`, icon: 'none' });
          this.onShow();
        }
      }
    });
  },
  onGoForm(e) {
    wx.navigateTo({ url: `/pages/form/index?type=${e.currentTarget.dataset.type}` });
  },
  onGoOrders(e) {
    getApp().globalData.ordersFilter = e.currentTarget.dataset.filter || 'all';
    wx.switchTab({ url: '/pages/orders/index' });
  },
  onGoApproval() { wx.switchTab({ url: '/pages/approval/index' }); },
  onGoStats() { wx.navigateTo({ url: '/pages/stats/index' }); },
  onGoDetail(e) { wx.navigateTo({ url: `/pages/detail/index?id=${e.currentTarget.dataset.id}` }); }
});
