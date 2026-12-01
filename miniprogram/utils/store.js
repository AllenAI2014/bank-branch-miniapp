const {
  WORK_ORDER_TYPES,
  DEMO_USERS,
  formatOffsetDate,
  formatNowTime,
  resolveReviewerName,
  buildOrderTitle
} = require('./schema');

const STORAGE_KEY = 'wx_bank_branch_state_v2';

function createSeedOrders() {
  const today = formatOffsetDate(0);
  const d1 = formatOffsetDate(-1);
  const d2 = formatOffsetDate(-2);
  const d3 = formatOffsetDate(-3);
  const d4 = formatOffsetDate(-5);

  return [
    {
      id: 'WC202612010052', type: 'wc', title: '客户拜访-区财政局', status: 'pending',
      date: today, time: '13:00', submitterId: 'u_external_zl', submitter: '张丽', submitterRole: '对公客户经理',
      reviewer: '网点负责人-王主任', collaborators: ['李明'],
      fields: { type: '客户拜访', date: today, time_from: '14:00', time_to: '16:30', destination: '区财政局预算科306室', transport: '公共交通', companions: '李明', reason: '回访区财政局专项资金托管账户续约事宜', approver: '网点负责人-王主任' },
      timeline: [
        { title: '工单提交', desc: '张丽发起员工外出工单', time: `${today} 13:00`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'MR202612010053', type: 'mr', title: '申领防疫物资-口罩消毒液', status: 'pending',
      date: today, time: '11:30', submitterId: 'u_external_wq', submitter: '王强', submitterRole: '综合柜员',
      reviewer: '网点负责人-王主任', collaborators: [],
      fields: { type: '防疫物资', items: '医用外科口罩 10盒、免洗消毒液 12瓶', total_qty: '22', amount: '420', purpose: '大厅便民台及柜台日常消杀补给', expected_date: formatOffsetDate(2), urgency: '加急', approver: '网点负责人-王主任' },
      timeline: [
        { title: '工单提交', desc: '王强发起物料申领工单', time: `${today} 11:30`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'IA202612010054', type: 'ia', title: '协助完成监管报表填报', status: 'pending',
      date: today, time: '10:00', submitterId: 'u_external_cf', submitter: '陈芳', submitterRole: '运营主管',
      reviewer: '网点负责人-王主任', collaborators: ['李明'],
      fields: { type: '资料办理', dept: '运营管理部', contact: '孙科长', desc: '年末监管反洗钱与大额交易台账核对并导出异常明细', expected_date: formatOffsetDate(1), priority: '紧急', related: '', approver: '网点负责人-王主任' },
      timeline: [
        { title: '工单提交', desc: '陈芳发起行内协助工单', time: `${today} 10:00`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'WC202612010050', type: 'wc', title: '客户拜访-财富广场张总', status: 'pending',
      date: today, time: '15:00', submitterId: 'u_liming', submitter: '李明', submitterRole: '客户经理',
      reviewer: '网点负责人-王主任', collaborators: [],
      fields: { type: '客户拜访', date: today, time_from: '15:30', time_to: '17:00', destination: '财富广场A座20楼', transport: '步行', companions: '无', reason: '拜访私行高净值客户张总，洽谈年末理财配置合作', approver: '网点负责人-王主任' },
      timeline: [
        { title: '工单提交', desc: '李明发起员工外出工单', time: `${today} 15:00`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'SE202612010055', type: 'seal', title: '合同专用章外带使用-高新区签约', status: 'pending',
      date: today, time: '09:40', submitterId: 'u_liming', submitter: '李明', submitterRole: '客户经理',
      reviewer: '支行行长-周行长', collaborators: ['王主任'],
      fields: { type: '合同专用章', reason: '赴高新科技园签署最高额授信协议（双人押运）', take_out: '是-外带使用（需行长审批）', use_date: formatOffsetDate(1), return_date: formatOffsetDate(1), destination: '高新科技园创新大厦8楼', approver: '支行行长-周行长' },
      timeline: [
        { title: '工单提交', desc: '李明发起印章外带申请', time: `${today} 09:40`, state: 'done' },
        { title: '等待行长审批', desc: '待 支行行长-周行长 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'DR202612010051', type: 'dr', title: '叫号机故障报修-大厅屏幕黑屏', status: 'processing',
      date: today, time: '10:30', submitterId: 'u_liming', submitter: '李明', submitterRole: '客户经理',
      reviewer: '部门负责人-刘经理', collaborators: ['张主管'],
      fields: { device_type: '叫号机', device_id: 'EQ-CD-2024-018', symptom: '叫号机屏幕黑屏，无法显示取号界面，已重启无效', fault_time: `${today} 10:15`, impact: '影响全网点业务', urgency: '特急-立即处理' },
      timeline: [
        { title: '报修派单', desc: '李明提交设备故障报修', time: `${today} 10:30`, state: 'done' },
        { title: '已受理派工', desc: '部门负责人-刘经理 已指派工程师上门检测', time: `${today} 10:42`, state: 'done' },
        { title: '维修处置中', desc: '工程师现场更换供电模块', time: '进行中', state: 'current' }
      ]
    },
    {
      id: 'MR202611300049', type: 'mr', title: '申领A4打印纸及办公耗材', status: 'done',
      date: d1, time: '14:00', submitterId: 'u_liming', submitter: '李明', submitterRole: '客户经理',
      reviewer: '网点负责人-王主任', collaborators: [],
      fields: { type: '办公耗材', items: 'A4打印纸 3箱、黑色签字笔 2盒', total_qty: '5', amount: '350', purpose: '理财签约区日常打印使用', expected_date: today, urgency: '普通', approver: '网点负责人-王主任' },
      timeline: [
        { title: '工单提交', desc: '李明提交物料申领工单', time: `${d1} 14:00`, state: 'done' },
        { title: '审批通过', desc: '网点负责人-王主任：同意申领', time: `${d1} 15:10`, state: 'done' },
        { title: '领用完成', desc: '库房已配送签收并归档', time: `${d1} 17:20`, state: 'done' }
      ]
    },
    {
      id: 'CC202611280046', type: 'cc', title: '客户投诉(设施环境)-ATM吞卡处理', status: 'pending',
      date: d3, time: '11:00', submitterId: 'u_external_wq', submitter: '王强', submitterRole: '综合柜员',
      reviewer: '大堂经理-张主管', collaborators: ['李明'],
      fields: { type: '设施环境', customer_name: '林女士', customer_contact: '139****6628', content: '客户在2号ATM取现时吞卡，希望尽快核验领回', amount: '3000', severity: '较重', handler: '大堂经理-张主管' },
      timeline: [
        { title: '投诉登记', desc: '王强登记客户投诉建议工单', time: `${d3} 11:00`, state: 'done' },
        { title: '等待受理', desc: '待 大堂经理-张主管 受理处理', time: '待受理', state: 'current' }
      ]
    },
    {
      id: 'EM202611260045', type: 'em', title: '安全事故应急报告-网点突发停电', status: 'done',
      date: d4, time: '08:30', submitterId: 'u_liming', submitter: '李明', submitterRole: '客户经理',
      reviewer: '支行行长-周行长', collaborators: ['王主任', '张主管'],
      fields: { type: '安全事故', level: '较大', occur_time: `${d4} 08:20`, desc: '市政电网检修突发停电，UPS已切入保障终端', actions: '已开启应急照明并疏导客户', reporter: '支行行长-周行长' },
      timeline: [
        { title: '应急直报', desc: '李明提交应急报告', time: `${d4} 08:30`, state: 'done' },
        { title: '领导批示', desc: '支行行长-周行长 已确认处置方案', time: `${d4} 08:36`, state: 'done' },
        { title: '解除应急并归档', desc: '供电恢复正常，完成复盘归档', time: `${d4} 10:15`, state: 'done' }
      ]
    }
  ];
}

function getDefaultState() {
  return {
    version: 2,
    currentUserId: null,
    counter: 56,
    orders: createSeedOrders(),
    drafts: {}
  };
}

function getState() {
  try {
    const saved = wx.getStorageSync(STORAGE_KEY);
    if (saved && saved.version === 2 && Array.isArray(saved.orders)) {
      return saved;
    }
  } catch (e) {}
  const fresh = getDefaultState();
  saveState(fresh);
  return fresh;
}

function saveState(st) {
  try {
    wx.setStorageSync(STORAGE_KEY, st);
  } catch (e) {}
}

function ensureInit() {
  getState();
}

function getCurrentUser() {
  const st = getState();
  if (!st.currentUserId) return null;
  return DEMO_USERS.find((u) => u.id === st.currentUserId) || DEMO_USERS[0];
}

function login(userId) {
  const st = getState();
  st.currentUserId = userId;
  saveState(st);
}

function logout() {
  const st = getState();
  st.currentUserId = null;
  saveState(st);
}

function resetDemoData() {
  const st = getState();
  const keepUser = st.currentUserId;
  const fresh = getDefaultState();
  fresh.currentUserId = keepUser;
  saveState(fresh);
}

function isReviewerFor(order, user) {
  if (!user || !order) return false;
  const r = order.reviewer || '';
  if (user.matchNames.some((n) => r.includes(n) || n.includes(r))) return true;
  if (user.id === 'u_wang' && r.includes('自选')) return true;
  return false;
}

function getPendingApprovals(user) {
  const st = getState();
  const u = user || getCurrentUser();
  if (!u) return [];
  return st.orders.filter((o) => o.status === 'pending' && isReviewerFor(o, u));
}

function getHandledByMe(user) {
  const st = getState();
  const u = user || getCurrentUser();
  if (!u) return [];
  return st.orders.filter((o) => o.status !== 'pending' && isReviewerFor(o, u));
}

function createOrder(type, fields, source = '小程序表单') {
  const st = getState();
  const user = getCurrentUser() || DEMO_USERS[0];
  const info = WORK_ORDER_TYPES[type];
  const dateStr = formatOffsetDate(0);
  const timeStr = formatNowTime();
  st.counter += 1;
  const id = `${info.prefix}${dateStr.replace(/-/g, '')}${String(st.counter).padStart(4, '0')}`;
  const reviewer = resolveReviewerName(type, fields);
  const title = buildOrderTitle(type, fields);

  const order = {
    id, type, title, status: 'pending', date: dateStr, time: timeStr,
    submitterId: user.id, submitter: user.name, submitterRole: user.role,
    reviewer, collaborators: [], fields: Object.assign({}, fields),
    timeline: [
      { title: info.mode === 'C' ? '应急直报' : '工单提交', desc: `${user.name}通过${source}发起${info.name}`, time: `${dateStr} ${timeStr}`, state: 'done' },
      { title: '等待审批', desc: `已流转至 ${reviewer} 处理`, time: '待处理', state: 'current' }
    ]
  };
  st.orders.unshift(order);
  delete st.drafts[type];
  saveState(st);
  return order;
}

function approveOrder(id, action, comment = '') {
  const st = getState();
  const user = getCurrentUser() || DEMO_USERS[1];
  const order = st.orders.find((o) => o.id === id);
  if (!order || order.status !== 'pending') return null;
  const now = `${formatOffsetDate(0)} ${formatNowTime()}`;
  const tl = order.timeline.filter((t) => t.state !== 'current');
  if (action === 'approve') {
    order.status = 'processing';
    tl.push({ title: '审批通过', desc: `${user.role}-${user.name}：${comment || '同意按规办理'}`, time: now, state: 'done' });
    tl.push({ title: '办理进行中', desc: '工单已进入执行环节', time: '进行中', state: 'current' });
  } else {
    order.status = 'rejected';
    tl.push({ title: '审批驳回', desc: `${user.role}-${user.name} · 原因：${comment || '请补充信息后重提'}`, time: now, state: 'rejected' });
  }
  order.timeline = tl;
  saveState(st);
  return order;
}

function completeOrder(id) {
  const st = getState();
  const user = getCurrentUser() || DEMO_USERS[0];
  const order = st.orders.find((o) => o.id === id);
  if (!order || order.status !== 'processing') return null;
  const now = `${formatOffsetDate(0)} ${formatNowTime()}`;
  order.status = 'done';
  order.timeline = order.timeline.filter((t) => t.state !== 'current').concat([
    { title: '办结归档', desc: `${user.name}确认任务已完成并归档`, time: now, state: 'done' }
  ]);
  saveState(st);
  return order;
}

function cancelOrder(id) {
  const st = getState();
  const user = getCurrentUser() || DEMO_USERS[0];
  const order = st.orders.find((o) => o.id === id);
  if (!order || order.status !== 'pending') return null;
  const now = `${formatOffsetDate(0)} ${formatNowTime()}`;
  order.status = 'cancelled';
  order.timeline = order.timeline.filter((t) => t.state !== 'current').concat([
    { title: '发起人撤销', desc: `${user.name}主动撤销了该工单`, time: now, state: 'muted' }
  ]);
  saveState(st);
  return order;
}

function saveDraft(type, fields) {
  const st = getState();
  st.drafts[type] = { type, fields: Object.assign({}, fields), updatedAt: `${formatOffsetDate(0)} ${formatNowTime()}` };
  saveState(st);
}

function getDraft(type) {
  return getState().drafts[type] || null;
}

module.exports = {
  ensureInit,
  getState,
  getCurrentUser,
  login,
  logout,
  resetDemoData,
  isReviewerFor,
  getPendingApprovals,
  getHandledByMe,
  createOrder,
  approveOrder,
  completeOrder,
  cancelOrder,
  saveDraft,
  getDraft
};
