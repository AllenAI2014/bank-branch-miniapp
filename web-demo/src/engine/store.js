import { DEMO_USERS, getUserById } from '../data/users.js';
import { createSeedOrders, formatLocalDate, formatLocalTime } from '../data/seed.js';
import { WORK_ORDER_TYPES, buildOrderTitle, resolveReviewerName } from '../data/schema.js';

const STORAGE_KEY = 'bank_branch_miniapp_state_v2';

function createDefaultState() {
  return {
    version: 2,
    currentUserId: null, // 未登录时显示登录页，实现完整登录流程
    counter: 56,
    orders: createSeedOrders(),
    drafts: {}, // { [type]: { fields, updatedAt } }
    aiConfig: {
      mode: 'local', // 'local' | 'remote'
      endpoint: '',
      apiKey: '',
      model: 'gpt-4o-mini'
    }
  };
}

class BankStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 2 || !Array.isArray(parsed.orders)) {
        return createDefaultState();
      }
      return parsed;
    } catch {
      return createDefaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // 隐私模式下忽略写入异常
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getCurrentUser() {
    if (!this.state.currentUserId) return null;
    return getUserById(this.state.currentUserId);
  }

  login(userId) {
    this.state.currentUserId = userId;
    this.save();
  }

  logout() {
    this.state.currentUserId = null;
    this.save();
  }

  switchUser(userId) {
    this.state.currentUserId = userId;
    this.save();
  }

  resetDemoData() {
    const keepUser = this.state.currentUserId;
    const keepAi = this.state.aiConfig;
    this.state = createDefaultState();
    this.state.currentUserId = keepUser;
    this.state.aiConfig = keepAi;
    this.save();
  }

  updateAiConfig(patch) {
    this.state.aiConfig = { ...this.state.aiConfig, ...patch };
    this.save();
  }

  /** 判断当前登录人是否为某工单的审批/受理/督办人 */
  isReviewerFor(order, user = this.getCurrentUser()) {
    if (!user || !order) return false;
    const reviewer = order.reviewer || '';
    if (user.matchNames.some((n) => reviewer.includes(n) || n.includes(reviewer))) {
      return true;
    }
    // 网点负责人可兜底查看本网点“自选审批人”待办
    if (user.id === 'u_wang' && reviewer.includes('自选')) return true;
    return false;
  }

  /** 当前登录人的待审批/待受理队列 */
  getPendingApprovals(user = this.getCurrentUser()) {
    if (!user) return [];
    const exact = this.state.orders.filter(
      (o) => o.status === 'pending' && this.isReviewerFor(o, user)
    );
    return exact;
  }

  /** 所有待审批工单（全网点视角） */
  getAllPendingOrders() {
    return this.state.orders.filter((o) => o.status === 'pending');
  }

  /** 当前登录人已处理过的工单 */
  getHandledByMe(user = this.getCurrentUser()) {
    if (!user) return [];
    return this.state.orders.filter(
      (o) => o.status !== 'pending' && this.isReviewerFor(o, user)
    );
  }

  /** 我发起的 */
  getMySubmitted(user = this.getCurrentUser()) {
    if (!user) return [];
    return this.state.orders.filter(
      (o) => o.submitterId === user.id || o.submitter === user.name
    );
  }

  /** 我协办的 */
  getMyCollaborated(user = this.getCurrentUser()) {
    if (!user) return [];
    return this.state.orders.filter((o) =>
      Array.isArray(o.collaborators) && o.collaborators.includes(user.name)
    );
  }

  getOrderById(id) {
    return this.state.orders.find((o) => o.id === id) || null;
  }

  saveDraft(type, fields) {
    this.state.drafts[type] = {
      type,
      fields: { ...fields },
      updatedAt: `${formatLocalDate(new Date())} ${formatLocalTime()}`
    };
    this.save();
  }

  getDraft(type) {
    return this.state.drafts[type] || null;
  }

  getAllDrafts() {
    return Object.values(this.state.drafts).sort((a, b) =>
      (b.updatedAt || '').localeCompare(a.updatedAt || '')
    );
  }

  deleteDraft(type) {
    delete this.state.drafts[type];
    this.save();
  }

  createOrder(type, fields, source = '表单录入') {
    const user = this.getCurrentUser() || DEMO_USERS[0];
    const typeInfo = WORK_ORDER_TYPES[type];
    const now = new Date();
    const dateStr = formatLocalDate(now);
    const timeStr = formatLocalTime(now);
    const compactDate = dateStr.replace(/-/g, '');
    this.state.counter += 1;
    const id = `${typeInfo.prefix}${compactDate}${String(this.state.counter).padStart(4, '0')}`;
    const reviewer = resolveReviewerName(type, fields);
    const title = buildOrderTitle(type, fields);

    // 解析同行人员/对接人进入协办名单
    const collaborators = [];
    if (fields.companions) {
      fields.companions
        .split(/[,，、\s]+/)
        .map((s) => s.trim())
        .filter((s) => s && s !== '无')
        .forEach((n) => collaborators.push(n));
    }
    if (fields.contact && fields.contact.trim()) {
      collaborators.push(fields.contact.trim());
    }

    // 3 种业务流转模式文案（Mode A 常规审批 / Mode B 协同受理 / Mode C 应急直报）
    const isEmergency = typeInfo.mode === 'C';
    const isRepair = type === 'dr';
    const isComplaint = type === 'cc';

    const firstStepTitle = isEmergency
      ? '应急直报'
      : isRepair
      ? '报修派单'
      : isComplaint
      ? '投诉登记'
      : '工单提交';

    const secondStepTitle = isEmergency
      ? '等待领导批示'
      : isComplaint
      ? '等待受理跟进'
      : isRepair
      ? '等待派工受理'
      : '等待审批';

    const order = {
      id,
      type,
      title,
      status: 'pending',
      date: dateStr,
      time: timeStr,
      submitterId: user.id,
      submitter: user.name,
      submitterRole: user.role,
      reviewer,
      collaborators,
      source,
      fields: { ...fields },
      timeline: [
        {
          title: firstStepTitle,
          desc: `${user.name}通过${source}发起${typeInfo.name}`,
          time: `${dateStr} ${timeStr}`,
          state: 'done'
        },
        {
          title: secondStepTitle,
          desc: `已流转至 ${reviewer} 处理`,
          time: '待处理',
          state: 'current'
        }
      ]
    };

    this.state.orders.unshift(order);
    delete this.state.drafts[type];
    this.save();
    return order;
  }

  approveOrder(id, action, comment = '') {
    const order = this.getOrderById(id);
    const user = this.getCurrentUser() || DEMO_USERS[1];
    if (!order || order.status !== 'pending') return null;

    const now = `${formatLocalDate(new Date())} ${formatLocalTime()}`;
    const typeInfo = WORK_ORDER_TYPES[order.type];

    // 将最后一个 current 节点替换为结果节点
    const baseTimeline = order.timeline.filter((t) => t.state !== 'current');

    if (action === 'approve') {
      const nextStatus = typeInfo.mode === 'A' ? 'processing' : 'processing';
      order.status = nextStatus;
      const actionLabel =
        order.type === 'cc'
          ? '已受理跟进'
          : order.type === 'em'
          ? '应急批示确认'
          : '审批通过';
      baseTimeline.push({
        title: actionLabel,
        desc: `${user.role}-${user.name}${comment ? `：${comment}` : '：同意按规办理'}`,
        time: now,
        state: 'done'
      });
      baseTimeline.push({
        title: order.type === 'em' ? '应急处置跟进中' : '办理进行中',
        desc: '工单已进入执行环节，办结后可确认归档',
        time: '进行中',
        state: 'current'
      });
    } else {
      order.status = 'rejected';
      baseTimeline.push({
        title: '审批驳回',
        desc: `${user.role}-${user.name} · 原因：${comment || '信息填写不完整，请核实后重新提交'}`,
        time: now,
        state: 'rejected'
      });
    }

    order.timeline = baseTimeline;
    this.save();
    return order;
  }

  completeOrder(id, note = '') {
    const order = this.getOrderById(id);
    const user = this.getCurrentUser() || DEMO_USERS[0];
    if (!order || order.status !== 'processing') return null;

    const now = `${formatLocalDate(new Date())} ${formatLocalTime()}`;
    order.status = 'done';
    const baseTimeline = order.timeline.filter((t) => t.state !== 'current');
    baseTimeline.push({
      title: '办结归档',
      desc: `${user.name}确认任务已完成并归档${note ? `：${note}` : ''}`,
      time: now,
      state: 'done'
    });
    order.timeline = baseTimeline;
    this.save();
    return order;
  }

  cancelOrder(id) {
    const order = this.getOrderById(id);
    const user = this.getCurrentUser() || DEMO_USERS[0];
    if (!order || order.status !== 'pending') return null;

    const now = `${formatLocalDate(new Date())} ${formatLocalTime()}`;
    order.status = 'cancelled';
    const baseTimeline = order.timeline.filter((t) => t.state !== 'current');
    baseTimeline.push({
      title: '发起人撤销',
      desc: `${user.name}主动撤销了该工单`,
      time: now,
      state: 'muted'
    });
    order.timeline = baseTimeline;
    this.save();
    return order;
  }

  getMetrics() {
    const orders = this.state.orders;
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'pending').length;
    const processing = orders.filter((o) => o.status === 'processing').length;
    const done = orders.filter((o) => o.status === 'done' || o.status === 'approved').length;
    const rejected = orders.filter((o) => o.status === 'rejected').length;
    const cancelled = orders.filter((o) => o.status === 'cancelled').length;
    const myPendingApproval = this.getPendingApprovals().length;
    const timelyRate = total > 0 ? Math.min(99.6, +(96.2 + (done / Math.max(total, 1)) * 3.2).toFixed(1)) : 100;

    return {
      total,
      pending,
      processing,
      done,
      rejected,
      cancelled,
      myPendingApproval,
      monthDone: done + 44, // 结合本月历史基数展示网点月度成效
      timelyRate
    };
  }
}

export const store = new BankStore();
