const { WORK_ORDER_ORDER, WORK_ORDER_TYPES } = require('../../utils/schema');
const store = require('../../utils/store');

Page({
  data: { summary: {}, typeBars: [], trends: [] },
  onShow() {
    const orders = store.getState().orders;
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'pending').length;
    const processing = orders.filter((o) => o.status === 'processing').length;
    const done = orders.filter((o) => o.status === 'done' || o.status === 'approved').length;

    const counts = {};
    orders.forEach((o) => { counts[o.type] = (counts[o.type] || 0) + 1; });
    const maxC = Math.max(1, ...Object.values(counts));
    const typeBars = WORK_ORDER_ORDER.map((k) => {
      const info = WORK_ORDER_TYPES[k];
      const c = counts[k] || 0;
      return {
        key: k, name: info.shortName, color: info.accent, count: c,
        pct: total ? Math.round((c / total) * 100) : 0,
        width: c ? Math.max(12, Math.round((c / maxC) * 100)) : 0
      };
    });

    const mNow = new Date().getMonth() + 1;
    const vals = [6, 9, 7, 11, 13, total];
    const maxV = Math.max(1, ...vals);
    const trends = vals.map((v, i) => ({
      month: `${((mNow - 1 - (5 - i) + 12) % 12) + 1}月`,
      val: v,
      height: Math.max(30, Math.round((v / maxV) * 165)),
      isNow: i === 5
    }));

    this.setData({ summary: { total, pending, processing, done }, typeBars, trends });
  }
});
