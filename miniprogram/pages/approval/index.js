const { WORK_ORDER_TYPES, STATUS_META, DEMO_USERS } = require('../../utils/schema');
const store = require('../../utils/store');

function decorate(list) {
  return list.map((o) => {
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
}

Page({
  data: {
    user: {},
    subTab: 'pending',
    pendingList: [],
    handledList: [],
    displayList: []
  },
  onShow() { this.refresh(); },
  refresh() {
    const user = store.getCurrentUser();
    if (!user) return;
    const pendingList = decorate(store.getPendingApprovals(user));
    const handledList = decorate(store.getHandledByMe(user));
    this.setData({
      user,
      pendingList,
      handledList,
      displayList: this.data.subTab === 'pending' ? pendingList : handledList
    });
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2, pendingCount: pendingList.length });
    }
  },
  onSubTab(e) {
    const subTab = e.currentTarget.dataset.tab;
    this.setData({
      subTab,
      displayList: subTab === 'pending' ? this.data.pendingList : this.data.handledList
    });
  },
  onQuickApprove(e) {
    store.approveOrder(e.currentTarget.dataset.id, 'approve', '同意按规办理');
    wx.showToast({ title: '已通过', icon: 'success' });
    this.refresh();
  },
  onQuickReject(e) {
    store.approveOrder(e.currentTarget.dataset.id, 'reject', '信息需补充完善');
    wx.showToast({ title: '已驳回', icon: 'none' });
    this.refresh();
  },
  onSwitchRole() {
    wx.showActionSheet({
      itemList: DEMO_USERS.map((u) => `${u.name} · ${u.role}`),
      success: (res) => {
        const u = DEMO_USERS[res.tapIndex];
        if (u) {
          store.login(u.id);
          this.refresh();
        }
      }
    });
  },
  onGoDetail(e) {
    wx.navigateTo({ url: `/pages/detail/index?id=${e.currentTarget.dataset.id}` });
  }
});
