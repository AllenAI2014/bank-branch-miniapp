const { WORK_ORDER_TYPES, STATUS_META } = require('../../utils/schema');
const store = require('../../utils/store');

Page({
  data: {
    keyword: '',
    activeFilter: 'all',
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待审批' },
      { key: 'processing', label: '进行中' },
      { key: 'done', label: '已完成' },
      { key: 'mine', label: '我发起的' },
      { key: 'collab', label: '我协办的' }
    ],
    list: []
  },
  onShow() {
    const app = getApp();
    if (app.globalData.ordersFilter) {
      this.setData({ activeFilter: app.globalData.ordersFilter });
      app.globalData.ordersFilter = '';
    }
    this.refreshList();
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      const u = store.getCurrentUser();
      this.getTabBar().setData({ selected: 1, pendingCount: u ? store.getPendingApprovals(u).length : 0 });
    }
  },
  onSearch(e) {
    this.setData({ keyword: e.detail.value.trim() });
    this.refreshList();
  },
  onTab(e) {
    this.setData({ activeFilter: e.currentTarget.dataset.key });
    this.refreshList();
  },
  refreshList() {
    const user = store.getCurrentUser();
    if (!user) return;
    let items = store.getState().orders.slice();
    const f = this.data.activeFilter;
    if (f === 'pending') items = items.filter((o) => o.status === 'pending');
    else if (f === 'processing') items = items.filter((o) => o.status === 'processing');
    else if (f === 'done') items = items.filter((o) => o.status === 'done' || o.status === 'approved');
    else if (f === 'mine') items = items.filter((o) => o.submitterId === user.id || o.submitter === user.name);
    else if (f === 'collab') items = items.filter((o) => (o.collaborators || []).includes(user.name));

    const kw = (this.data.keyword || '').toLowerCase();
    if (kw) {
      items = items.filter((o) => o.title.toLowerCase().includes(kw) || o.id.toLowerCase().includes(kw) || (o.submitter || '').toLowerCase().includes(kw));
    }

    this.setData({
      list: items.map((o) => {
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
      })
    });
  },
  onGoDetail(e) {
    wx.navigateTo({ url: `/pages/detail/index?id=${e.currentTarget.dataset.id}` });
  }
});
