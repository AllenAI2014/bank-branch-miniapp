/**
 * 网点赋能工具 · 原生小程序工单业务 Schema（严格忠实原业务 7 大工单与全部字段）
 */

const WORK_ORDER_TYPES = {
  wc: {
    key: 'wc', name: '员工外出工单', shortName: '员工外出', prefix: 'WC', mode: 'A', modeLabel: '常规审批',
    accent: '#1E437A', accentBg: '#EDF3FC', code: 'OUT',
    samplePrompt: '明天下午3点去财富广场20楼拜访客户张总，走路去，找王主任审批'
  },
  mr: {
    key: 'mr', name: '物料申领工单', shortName: '物料申领', prefix: 'MR', mode: 'A', modeLabel: '常规审批',
    accent: '#9E783B', accentBg: '#FAF3E6', code: 'MAT',
    samplePrompt: '申领3箱A4打印纸和2盒黑色签字笔，预估350元，网点办公用，加急'
  },
  ia: {
    key: 'ia', name: '行内协助任务工单', shortName: '行内协助', prefix: 'IA', mode: 'B', modeLabel: '跨部协同',
    accent: '#1D7A56', accentBg: '#EAF6F1', code: 'OPS',
    samplePrompt: '需要信息技术部帮忙排查大厅POS机连不上网的问题，紧急，明天完成'
  },
  dr: {
    key: 'dr', name: '设备故障报修工单', shortName: '设备报修', prefix: 'DR', mode: 'B', modeLabel: '派单处置',
    accent: '#B87D14', accentBg: '#FDF6E7', code: 'FIX',
    samplePrompt: '大厅叫号机黑屏无法取号，影响全网点业务，特急立即处理'
  },
  seal: {
    key: 'seal', name: '印章证照使用工单', shortName: '印章证照', prefix: 'SE', mode: 'B', modeLabel: '用印管控',
    accent: '#5B3E96', accentBg: '#F3EFFB', code: 'SEAL',
    samplePrompt: '明天外带合同专用章去高新科技园签约，当天归还，请周行长审批'
  },
  cc: {
    key: 'cc', name: '客户投诉建议工单', shortName: '客户投诉', prefix: 'CC', mode: 'B', modeLabel: '受理跟进',
    accent: '#B93838', accentBg: '#FCEEEE', code: 'VOC',
    samplePrompt: '客户赵先生投诉大厅等待时间过长，联系电话13800138999，一般等级，请张主管受理'
  },
  em: {
    key: 'em', name: '突发事件应急报告', shortName: '应急报告', prefix: 'EM', mode: 'C', modeLabel: '应急直报',
    accent: '#B93838', accentBg: '#FCEEEE', code: 'SOS',
    samplePrompt: '网点突发停电影响部分柜面办理，事件等级较大，已启动应急照明，上报周行长'
  }
};

const WORK_ORDER_ORDER = ['wc', 'mr', 'ia', 'dr', 'seal', 'cc', 'em'];

const FORM_FIELDS = {
  wc: [
    { name: '外出类型', key: 'type', type: 'select', options: ['客户拜访', '业务洽谈', '材料报送', '会议参会', '外勤作业', '其他'], required: true },
    { name: '外出日期', key: 'date', type: 'date', required: true },
    { name: '外出时间', key: 'time_from', type: 'time', required: true },
    { name: '预计返回时间', key: 'time_to', type: 'time', required: true },
    { name: '目的地', key: 'destination', type: 'text', placeholder: '如：财富广场20楼' },
    { name: '交通方式', key: 'transport', type: 'select', options: ['步行', '公共交通', '公车', '自驾', '其他'] },
    { name: '同行人员', key: 'companions', type: 'text', placeholder: '多人用逗号分隔' },
    { name: '事由说明', key: 'reason', type: 'textarea', required: true, placeholder: '请详细说明外出事由...' },
    { name: '审批人', key: 'approver', type: 'select', options: ['网点负责人-王主任', '支行分管-赵行长', '自选审批人'], required: true }
  ],
  mr: [
    { name: '申领类型', key: 'type', type: 'select', options: ['办公耗材', '宣传物料', '设备耗材', '清洁用品', '防疫物资', '其他'], required: true },
    { name: '物料明细', key: 'items', type: 'textarea', required: true, placeholder: '请逐项列出：物料名称、规格型号、数量...' },
    { name: '申领数量合计', key: 'total_qty', type: 'number', required: true, placeholder: '请输入数字' },
    { name: '预估金额(元)', key: 'amount', type: 'number', placeholder: '如不确定可填估算值' },
    { name: '用途说明', key: 'purpose', type: 'textarea', required: true, placeholder: '请说明用途...' },
    { name: '期望送达日期', key: 'expected_date', type: 'date', required: true },
    { name: '紧急程度', key: 'urgency', type: 'select', options: ['普通', '加急', '特急'], required: true },
    { name: '审批人', key: 'approver', type: 'select', options: ['网点负责人-王主任', '支行分管-赵行长', '财务审批-陈主管'], required: true }
  ],
  ia: [
    { name: '协助类型', key: 'type', type: 'select', options: ['业务协助', '资料办理', '系统协助', '专项任务', '培训支持', '其他'], required: true },
    { name: '协助部门', key: 'dept', type: 'select', options: ['信息技术部', '合规部', '运营管理部', '人力资源部', '风险管理部', '其他'], required: true },
    { name: '指定对接人', key: 'contact', type: 'text', placeholder: '如已知对接人请填写' },
    { name: '事项描述', key: 'desc', type: 'textarea', required: true, placeholder: '请详细描述需要协助的事项...' },
    { name: '期望完成日期', key: 'expected_date', type: 'date', required: true },
    { name: '优先级', key: 'priority', type: 'select', options: ['普通', '紧急', '特急'], required: true },
    { name: '关联工单', key: 'related', type: 'text', placeholder: '如有关联工单请输入编号' },
    { name: '审批人', key: 'approver', type: 'select', options: ['网点负责人-王主任', '部门负责人-刘经理', '自选审批人'], required: true }
  ],
  dr: [
    { name: '设备类型', key: 'device_type', type: 'select', options: ['ATM/CRS', '打印机', '电脑/终端', '网络设备', '叫号机', '监控设备', '空调/电器', '其他'], required: true },
    { name: '设备编号', key: 'device_id', type: 'text', placeholder: '设备资产编号' },
    { name: '故障现象', key: 'symptom', type: 'textarea', required: true, placeholder: '请描述故障现象...' },
    { name: '故障发生时间', key: 'fault_time', type: 'text', placeholder: '如：2026-12-01 10:15' },
    { name: '影响范围', key: 'impact', type: 'select', options: ['仅影响单台设备', '影响部分业务', '影响全网点业务'] },
    { name: '紧急程度', key: 'urgency', type: 'select', options: ['普通-24小时内', '紧急-4小时内', '特急-立即处理'], required: true }
  ],
  seal: [
    { name: '印章/证照类型', key: 'type', type: 'select', options: ['行政公章', '合同专用章', '财务专用章', '法定代表人章', '营业执照', '金融许可证', '其他'], required: true },
    { name: '使用事由', key: 'reason', type: 'textarea', required: true, placeholder: '请说明使用事由...' },
    { name: '是否外带', key: 'take_out', type: 'select', options: ['否-行内使用', '是-外带使用（需行长审批）'] },
    { name: '预计使用日期', key: 'use_date', type: 'date', required: true },
    { name: '预计归还日期', key: 'return_date', type: 'date', required: true },
    { name: '外带目的地', key: 'destination', type: 'text', placeholder: '如不外带可不填' },
    { name: '审批人', key: 'approver', type: 'select', options: ['网点负责人-王主任', '支行行长-周行长'], required: true }
  ],
  cc: [
    { name: '投诉/建议类型', key: 'type', type: 'select', options: ['服务态度', '业务差错', '等待时间', '产品问题', '设施环境', '建议意见', '其他'], required: true },
    { name: '客户姓名', key: 'customer_name', type: 'text', placeholder: '如：张先生' },
    { name: '客户联系方式', key: 'customer_contact', type: 'text', placeholder: '手机号或座机' },
    { name: '投诉/建议内容', key: 'content', type: 'textarea', required: true, placeholder: '请记录具体情况...' },
    { name: '涉及金额(元)', key: 'amount', type: 'number', placeholder: '选填' },
    { name: '严重等级', key: 'severity', type: 'select', options: ['一般', '较重', '严重', '重大'], required: true },
    { name: '受理人', key: 'handler', type: 'select', options: ['大堂经理-张主管', '客户经理-陈经理', '网点负责人-王主任'], required: true }
  ],
  em: [
    { name: '事件类型', key: 'type', type: 'select', options: ['系统故障', '安全事故', '自然灾害', '客户群体事件', '监管检查', '舆情事件', '其他'], required: true },
    { name: '事件等级', key: 'level', type: 'select', options: ['一般', '较大', '重大', '特别重大'], required: true },
    { name: '发生时间', key: 'occur_time', type: 'text', required: true, placeholder: '如：2026-12-01 08:20' },
    { name: '事件描述', key: 'desc', type: 'textarea', required: true, placeholder: '请客观描述事件经过...' },
    { name: '已采取措施', key: 'actions', type: 'textarea', placeholder: '当前已采取的应急措施...' },
    { name: '上报人员', key: 'reporter', type: 'select', options: ['支行行长-周行长', '分行应急办', '总行安保部'], required: true }
  ]
};

const STATUS_META = {
  pending: { label: '待审批', color: '#B87D14', bg: '#FDF6E7' },
  processing: { label: '进行中', color: '#1F5199', bg: '#EDF3FC' },
  approved: { label: '已通过', color: '#1D7A56', bg: '#EAF6F1' },
  done: { label: '已完成', color: '#1D7A56', bg: '#EAF6F1' },
  rejected: { label: '已驳回', color: '#B93838', bg: '#FCEEEE' },
  cancelled: { label: '已撤销', color: '#6E7A8A', bg: '#F0F2F5' }
};

const DEMO_USERS = [
  { id: 'u_liming', empNo: 'YH01028', phone: '13800138001', password: '123456', name: '李明', avatarText: '李', branch: '城东中心支行', role: '客户经理', roleTag: '一线发起 / 协办', matchNames: ['李明', '客户经理-李明'] },
  { id: 'u_wang', empNo: 'YH00105', phone: '13800138002', password: '123456', name: '王主任', avatarText: '王', branch: '城东中心支行', role: '网点负责人', roleTag: '核心审批人', matchNames: ['王主任', '网点负责人-王主任'] },
  { id: 'u_zhou', empNo: 'YH00001', phone: '13800138003', password: '123456', name: '周行长', avatarText: '周', branch: '城东中心支行', role: '支行行长', roleTag: '高阶审批 / 应急督办', matchNames: ['周行长', '支行行长-周行长'] },
  { id: 'u_zhang', empNo: 'YH00312', phone: '13800138004', password: '123456', name: '张主管', avatarText: '张', branch: '城东中心支行', role: '大堂经理', roleTag: '投诉受理 / 运维协办', matchNames: ['张主管', '大堂经理-张主管'] }
];

function formatOffsetDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatNowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function resolveReviewerName(type, fields = {}) {
  if (type === 'dr') return '部门负责人-刘经理';
  if (type === 'cc') return fields.handler || '大堂经理-张主管';
  if (type === 'em') return fields.reporter || '支行行长-周行长';
  if (type === 'seal' && String(fields.take_out || '').startsWith('是')) return fields.approver || '支行行长-周行长';
  return fields.approver || '网点负责人-王主任';
}

function buildOrderTitle(type, fields = {}) {
  const info = WORK_ORDER_TYPES[type];
  if (!info) return '网点工单';
  if (type === 'wc') return `${fields.type || '员工外出'}${fields.destination ? '-' + fields.destination : ''}`;
  if (type === 'mr') return `申领${String(fields.items || fields.type || '办公物料').split(/[，,\n]/)[0].slice(0, 16)}`;
  if (type === 'ia') return String(fields.desc || `${fields.dept || ''}协助`).slice(0, 20);
  if (type === 'dr') return `${fields.device_type || '设备'}故障报修`;
  if (type === 'seal') return `${fields.type || '印章证照'}${String(fields.take_out || '').startsWith('是') ? '外带使用' : '行内使用'}`;
  if (type === 'cc') return `客户投诉(${fields.type || '反馈'})`;
  if (type === 'em') return `${fields.type || '突发事件'}应急报告`;
  return info.name;
}

module.exports = {
  WORK_ORDER_TYPES,
  WORK_ORDER_ORDER,
  FORM_FIELDS,
  STATUS_META,
  DEMO_USERS,
  formatOffsetDate,
  formatNowTime,
  resolveReviewerName,
  buildOrderTitle
};
