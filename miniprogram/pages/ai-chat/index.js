const { WORK_ORDER_ORDER, WORK_ORDER_TYPES } = require('../../utils/schema');
const { parseOrder } = require('../../utils/nlp');
const store = require('../../utils/store');

Page({
  data: {
    inputVal: '',
    scrollToId: '',
    samples: WORK_ORDER_ORDER.map((k) => WORK_ORDER_TYPES[k]),
    messages: [
      { id: 'm0', role: 'ai', text: '您好！我是网点赋能 AI 工单助手。请说出或输入您要办理的事项，我会自动识别 7 类工单并预填表单。' }
    ]
  },
  activeDraft: null,
  onLoad() {
    const app = getApp();
    if (app.globalData.aiInitialText) {
      const txt = app.globalData.aiInitialText;
      app.globalData.aiInitialText = '';
      this.processText(txt);
    }
  },
  onInput(e) { this.setData({ inputVal: e.detail.value }); },
  onSend() {
    const txt = (this.data.inputVal || '').trim();
    if (!txt) return;
    this.setData({ inputVal: '' });
    this.processText(txt);
  },
  onTapSample(e) {
    this.activeDraft = null;
    this.processText(e.currentTarget.dataset.text);
  },
  onVoiceAction() {
    wx.showActionSheet({
      itemList: WORK_ORDER_ORDER.slice(0, 6).map((k) => `语音模拟：${WORK_ORDER_TYPES[k].shortName}`),
      success: (res) => {
        const k = WORK_ORDER_ORDER[res.tapIndex];
        this.activeDraft = null;
        this.processText(WORK_ORDER_TYPES[k].samplePrompt);
      }
    });
  },
  processText(text) {
    const list = this.data.messages.slice();
    const uid = `m${Date.now()}u`;
    list.push({ id: uid, role: 'user', text });
    const result = parseOrder(text, this.activeDraft);
    const aid = `m${Date.now()}a`;
    if (result.matched) {
      this.activeDraft = { type: result.type, fields: result.fields };
      list.push({ id: aid, role: 'ai', type: 'extract', result });
    } else {
      list.push({ id: aid, role: 'ai', text: '暂未识别具体工单类型，请补充“外出拜访”“申领耗材”“设备报修”“印章外带”等关键词，或点下方示例快捷体验。' });
    }
    this.setData({ messages: list, scrollToId: aid });
  },
  onOpenForm(e) {
    const msg = this.data.messages[e.currentTarget.dataset.idx];
    if (!msg || !msg.result) return;
    getApp().globalData.prefillPayload = { type: msg.result.type, fields: msg.result.fields };
    wx.navigateTo({ url: `/pages/form/index?type=${msg.result.type}&prefill=1` });
  },
  onDirectSubmit(e) {
    const msg = this.data.messages[e.currentTarget.dataset.idx];
    if (!msg || !msg.result) return;
    const order = store.createOrder(msg.result.type, msg.result.fields, 'AI 语音一键建单');
    wx.showToast({ title: '已提交审批', icon: 'success' });
    setTimeout(() => {
      wx.redirectTo({ url: `/pages/detail/index?id=${order.id}` });
    }, 400);
  }
});
