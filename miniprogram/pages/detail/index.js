const { FORM_FIELDS, STATUS_META, WORK_ORDER_TYPES } = require('../../utils/schema');
const store = require('../../utils/store');

Page({
  data: {
    orderId: '',
    order: null,
    typeInfo: {},
    statusMeta: {},
    kvList: [],
    comment: '',
    canApprove: false,
    canCancel: false,
    canComplete: false
  },
  onLoad(options) {
    this.setData({ orderId: options.id || '' });
    this.loadOrder();
  },
  loadOrder() {
    const order = store.getState().orders.find((o) => o.id === this.data.orderId);
    if (!order) return;
    const user = store.getCurrentUser();
    const typeInfo = WORK_ORDER_TYPES[order.type] || {};
    const statusMeta = STATUS_META[order.status] || STATUS_META.pending;
    const defs = FORM_FIELDS[order.type] || [];
    const kvList = defs
      .filter((f) => order.fields && order.fields[f.key])
      .map((f) => ({ name: f.name, value: order.fields[f.key] }));

    const isReviewer = store.isReviewerFor(order, user);
    const isMine = user && (order.submitterId === user.id || order.submitter === user.name);

    this.setData({
      order,
      typeInfo,
      statusMeta,
      kvList,
      canApprove: order.status === 'pending' && isReviewer,
      canCancel: order.status === 'pending' && isMine,
      canComplete: order.status === 'processing' && (isMine || isReviewer)
    });
  },
  onCopyId() {
    wx.setClipboardData({ data: this.data.order.id });
  },
  onComment(e) { this.setData({ comment: e.detail.value }); },
  onApprove() {
    store.approveOrder(this.data.orderId, 'approve', this.data.comment);
    wx.showToast({ title: '已审批通过', icon: 'success' });
    this.loadOrder();
  },
  onReject() {
    store.approveOrder(this.data.orderId, 'reject', this.data.comment);
    wx.showToast({ title: '已驳回', icon: 'none' });
    this.loadOrder();
  },
  onComplete() {
    store.completeOrder(this.data.orderId);
    wx.showToast({ title: '已办结归档', icon: 'success' });
    this.loadOrder();
  },
  onCancel() {
    wx.showModal({
      title: '撤销工单',
      content: '确认要撤销此工单申请吗？',
      success: (res) => {
        if (res.confirm) {
          store.cancelOrder(this.data.orderId);
          wx.showToast({ title: '已撤销', icon: 'none' });
          this.loadOrder();
        }
      }
    });
  }
});
