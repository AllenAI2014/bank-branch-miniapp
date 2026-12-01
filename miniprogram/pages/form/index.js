const { FORM_FIELDS, WORK_ORDER_TYPES } = require('../../utils/schema');
const { parseOrder } = require('../../utils/nlp');
const store = require('../../utils/store');

Page({
  data: {
    type: 'wc',
    typeInfo: WORK_ORDER_TYPES.wc,
    fieldsDef: FORM_FIELDS.wc,
    values: {},
    sealOutWarning: false
  },
  onLoad(options) {
    const type = options.type && WORK_ORDER_TYPES[options.type] ? options.type : 'wc';
    const typeInfo = WORK_ORDER_TYPES[type];
    wx.setNavigationBarTitle({ title: typeInfo.shortName });

    let values = {};
    const draft = store.getDraft(type);
    if (draft && draft.fields) values = Object.assign({}, draft.fields);
    if (options.prefill) {
      const p = getApp().globalData.prefillPayload;
      if (p && p.type === type) {
        values = Object.assign({}, p.fields);
        getApp().globalData.prefillPayload = null;
      }
    }
    this.setData({
      type,
      typeInfo,
      fieldsDef: FORM_FIELDS[type],
      values,
      sealOutWarning: type === 'seal' && String(values.take_out || '').startsWith('是')
    });
  },
  onInput(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({ [`values.${key}`]: e.detail.value });
  },
  onPickChip(e) {
    const { key, val } = e.currentTarget.dataset;
    const patch = { [`values.${key}`]: val };
    if (this.data.type === 'seal' && key === 'take_out') {
      const isOut = String(val).startsWith('是');
      patch.sealOutWarning = isOut;
      if (isOut) patch['values.approver'] = '支行行长-周行长';
    }
    this.setData(patch);
  },
  onVoiceFill() {
    const parsed = parseOrder(this.data.typeInfo.samplePrompt, { type: this.data.type, fields: this.data.values });
    if (parsed.matched) {
      this.setData({
        values: parsed.fields,
        sealOutWarning: this.data.type === 'seal' && String(parsed.fields.take_out || '').startsWith('是')
      });
      wx.showToast({ title: '已智能预填字段，请核对', icon: 'none' });
    }
  },
  onSaveDraft() {
    store.saveDraft(this.data.type, this.data.values);
    wx.showToast({ title: '草稿已保存', icon: 'success' });
  },
  onSubmit() {
    const missing = this.data.fieldsDef.find((f) => f.required && !String(this.data.values[f.key] || '').trim());
    if (missing) {
      wx.showToast({ title: `请填写：${missing.name}`, icon: 'none' });
      return;
    }
    const order = store.createOrder(this.data.type, this.data.values, '小程序表单');
    wx.showToast({ title: '已提交审批', icon: 'success' });
    setTimeout(() => {
      wx.redirectTo({ url: `/pages/detail/index?id=${order.id}` });
    }, 450);
  }
});
