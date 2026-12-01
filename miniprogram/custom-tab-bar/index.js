const store = require('../utils/store');

Component({
  data: {
    selected: 0,
    pendingCount: 0
  },
  lifetimes: {
    attached() {
      this.syncBadge();
    }
  },
  methods: {
    syncBadge() {
      const u = store.getCurrentUser();
      const cnt = u ? store.getPendingApprovals(u).length : 0;
      this.setData({ pendingCount: cnt });
    },
    switchTab(e) {
      const { path, index } = e.currentTarget.dataset;
      this.setData({ selected: Number(index) });
      wx.switchTab({ url: path });
    },
    onTapCenterAi() {
      wx.showActionSheet({
        itemList: ['AI 语音一句话建单（推荐）', '员工外出 / 物料申领 / 行内协助', '设备报修 / 印章证照 / 客诉 / 应急'],
        success: (res) => {
          if (res.tapIndex === 0) {
            getApp().globalData.aiInitialText = '';
            wx.navigateTo({ url: '/pages/ai-chat/index' });
          } else if (res.tapIndex === 1) {
            wx.showActionSheet({
              itemList: ['员工外出工单', '物料申领工单', '行内协助任务工单'],
              success: (r2) => {
                const keys = ['wc', 'mr', 'ia'];
                wx.navigateTo({ url: `/pages/form/index?type=${keys[r2.tapIndex]}` });
              }
            });
          } else {
            wx.showActionSheet({
              itemList: ['设备故障报修工单', '印章证照使用工单', '客户投诉建议工单', '突发事件应急报告'],
              success: (r3) => {
                const keys = ['dr', 'seal', 'cc', 'em'];
                wx.navigateTo({ url: `/pages/form/index?type=${keys[r3.tapIndex]}` });
              }
            });
          }
        }
      });
    }
  }
});
