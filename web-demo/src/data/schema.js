/**
 * 网点赋能工具 · 核心工单业务 Schema
 * 严格遵循原业务定义：7 大工单类型、3 种流转模式（A 常规审批 / B 协同受理 / C 应急上报）及全部原始字段与枚举选项。
 */

export const WORK_ORDER_TYPES = {
  wc: {
    key: 'wc',
    name: '员工外出工单',
    shortName: '员工外出',
    prefix: 'WC',
    mode: 'A',
    modeLabel: '常规审批',
    icon: 'briefcase',
    accent: '#1E437A',
    accentBg: '#EDF3FC',
    desc: '客户拜访、洽谈、材料报送等外勤报备',
    samplePrompt: '明天下午3点去财富广场20楼拜访客户张总，走路去，预计4点半回，找王主任审批'
  },
  mr: {
    key: 'mr',
    name: '物料申领工单',
    shortName: '物料申领',
    prefix: 'MR',
    mode: 'A',
    modeLabel: '常规审批',
    icon: 'package',
    accent: '#9E783B',
    accentBg: '#FAF3E6',
    desc: '办公耗材、宣传品、设备耗材及物资请领',
    samplePrompt: '申领3箱A4打印纸和2盒黑色签字笔，预估350元，网点日常办公用，加急'
  },
  ia: {
    key: 'ia',
    name: '行内协助任务工单',
    shortName: '行内协助',
    prefix: 'IA',
    mode: 'B',
    modeLabel: '跨部协同',
    icon: 'handshake',
    accent: '#1D7A56',
    accentBg: '#EAF6F1',
    desc: '跨部门业务协作、系统支持与专项任务对接',
    samplePrompt: '需要信息技术部帮忙排查大厅POS机连不上网的问题，比较紧急，希望明天完成'
  },
  dr: {
    key: 'dr',
    name: '设备故障报修工单',
    shortName: '设备报修',
    prefix: 'DR',
    mode: 'B',
    modeLabel: '派单处置',
    icon: 'wrench',
    accent: '#B87D14',
    accentBg: '#FDF6E7',
    desc: 'ATM/叫号机/终端/网络及网点设备故障报修',
    samplePrompt: '大厅叫号机黑屏无法取号，重启无效，影响全网点业务，特急立即处理'
  },
  seal: {
    key: 'seal',
    name: '印章证照使用工单',
    shortName: '印章证照',
    prefix: 'SE',
    mode: 'B',
    modeLabel: '用印管控',
    icon: 'stamp',
    accent: '#5B3E96',
    accentBg: '#F3EFFB',
    desc: '公章、合同章及营业执照用印与外带审批',
    samplePrompt: '明天外带合同专用章去高新区产业园签约，当天归还，请周行长审批'
  },
  cc: {
    key: 'cc',
    name: '客户投诉建议工单',
    shortName: '客户投诉',
    prefix: 'CC',
    mode: 'B',
    modeLabel: '受理跟进',
    icon: 'messageAlert',
    accent: '#B93838',
    accentBg: '#FCEEEE',
    desc: '客户服务投诉、业务差错及意见建议受理登记',
    samplePrompt: '客户赵先生投诉大厅等待时间过长，联系电话13800138000，一般等级，请张主管受理'
  },
  em: {
    key: 'em',
    name: '突发事件应急报告',
    shortName: '应急报告',
    prefix: 'EM',
    mode: 'C',
    modeLabel: '应急直报',
    icon: 'shieldAlert',
    accent: '#B93838',
    accentBg: '#FCEEEE',
    desc: '停电、系统中断、安防与舆情突发事件快速上报',
    samplePrompt: '网点突发停电导致部分柜面中断，事件等级较大，已启动应急照明并安抚客户，上报周行长'
  }
};

export const WORK_ORDER_ORDER = ['wc', 'mr', 'ia', 'dr', 'seal', 'cc', 'em'];

export const MODE_GROUPS = [
  { mode: 'A', label: '常规报备与申领', keys: ['wc', 'mr'] },
  { mode: 'B', label: '协同、运维与合规受理', keys: ['ia', 'dr', 'seal', 'cc'] },
  { mode: 'C', label: '突发应急直报', keys: ['em'] }
];

export const FORM_FIELDS = {
  wc: [
    { name: '外出类型', key: 'type', type: 'select', widget: 'chips', options: ['客户拜访', '业务洽谈', '材料报送', '会议参会', '外勤作业', '其他'], required: true },
    { name: '外出日期', key: 'date', type: 'date', required: true },
    { name: '外出时间', key: 'time_from', type: 'time', required: true },
    { name: '预计返回时间', key: 'time_to', type: 'time', required: true },
    { name: '目的地', key: 'destination', type: 'text', placeholder: '如：财富广场20楼' },
    { name: '交通方式', key: 'transport', type: 'select', widget: 'chips', options: ['步行', '公共交通', '公车', '自驾', '其他'] },
    { name: '同行人员', key: 'companions', type: 'text', placeholder: '多人用逗号分隔' },
    { name: '事由说明', key: 'reason', type: 'textarea', required: true, voice: true, placeholder: '请详细说明外出事由...' },
    { name: '审批人', key: 'approver', type: 'select', widget: 'chips', options: ['网点负责人-王主任', '支行分管-赵行长', '自选审批人'], required: true }
  ],
  mr: [
    { name: '申领类型', key: 'type', type: 'select', widget: 'chips', options: ['办公耗材', '宣传物料', '设备耗材', '清洁用品', '防疫物资', '其他'], required: true },
    { name: '物料明细', key: 'items', type: 'textarea', required: true, voice: true, placeholder: '请逐项列出：物料名称、规格型号、数量...' },
    { name: '申领数量合计', key: 'total_qty', type: 'number', required: true, placeholder: '如：5' },
    { name: '预估金额(元)', key: 'amount', type: 'number', placeholder: '如不确定可填估算值' },
    { name: '用途说明', key: 'purpose', type: 'textarea', required: true, voice: true, placeholder: '请简述申领用途...' },
    { name: '期望送达日期', key: 'expected_date', type: 'date', required: true },
    { name: '紧急程度', key: 'urgency', type: 'select', widget: 'chips', options: ['普通', '加急', '特急'], required: true },
    { name: '审批人', key: 'approver', type: 'select', widget: 'chips', options: ['网点负责人-王主任', '支行分管-赵行长', '财务审批-陈主管'], required: true }
  ],
  ia: [
    { name: '协助类型', key: 'type', type: 'select', widget: 'chips', options: ['业务协助', '资料办理', '系统协助', '专项任务', '培训支持', '其他'], required: true },
    { name: '协助部门', key: 'dept', type: 'select', widget: 'chips', options: ['信息技术部', '合规部', '运营管理部', '人力资源部', '风险管理部', '其他'], required: true },
    { name: '指定对接人', key: 'contact', type: 'text', placeholder: '如已知对接人请填写' },
    { name: '事项描述', key: 'desc', type: 'textarea', required: true, voice: true, placeholder: '请详细描述需要协助的事项...' },
    { name: '期望完成日期', key: 'expected_date', type: 'date', required: true },
    { name: '优先级', key: 'priority', type: 'select', widget: 'chips', options: ['普通', '紧急', '特急'], required: true },
    { name: '关联工单', key: 'related', type: 'text', placeholder: '如有关联工单请输入编号' },
    { name: '审批人', key: 'approver', type: 'select', widget: 'chips', options: ['网点负责人-王主任', '部门负责人-刘经理', '自选审批人'], required: true }
  ],
  dr: [
    { name: '设备类型', key: 'device_type', type: 'select', widget: 'chips', options: ['ATM/CRS', '打印机', '电脑/终端', '网络设备', '叫号机', '监控设备', '空调/电器', '其他'], required: true },
    { name: '设备编号', key: 'device_id', type: 'text', placeholder: '设备资产编号（选填）' },
    { name: '故障现象', key: 'symptom', type: 'textarea', required: true, voice: true, placeholder: '请描述故障现象，如：无法开机、显示异常...' },
    { name: '故障发生时间', key: 'fault_time', type: 'datetime-local' },
    { name: '影响范围', key: 'impact', type: 'select', widget: 'chips', options: ['仅影响单台设备', '影响部分业务', '影响全网点业务'] },
    { name: '紧急程度', key: 'urgency', type: 'select', widget: 'chips', options: ['普通-24小时内', '紧急-4小时内', '特急-立即处理'], required: true }
  ],
  seal: [
    { name: '印章/证照类型', key: 'type', type: 'select', widget: 'chips', options: ['行政公章', '合同专用章', '财务专用章', '法定代表人章', '营业执照', '金融许可证', '其他'], required: true },
    { name: '使用事由', key: 'reason', type: 'textarea', required: true, voice: true, placeholder: '请说明用印或证照使用事由...' },
    { name: '是否外带', key: 'take_out', type: 'select', widget: 'chips', options: ['否-行内使用', '是-外带使用（需行长审批）'] },
    { name: '预计使用日期', key: 'use_date', type: 'date', required: true },
    { name: '预计归还日期', key: 'return_date', type: 'date', required: true },
    { name: '外带目的地', key: 'destination', type: 'text', placeholder: '如不外带可不填' },
    { name: '审批人', key: 'approver', type: 'select', widget: 'chips', options: ['网点负责人-王主任', '支行行长-周行长'], required: true }
  ],
  cc: [
    { name: '投诉/建议类型', key: 'type', type: 'select', widget: 'chips', options: ['服务态度', '业务差错', '等待时间', '产品问题', '设施环境', '建议意见', '其他'], required: true },
    { name: '客户姓名', key: 'customer_name', type: 'text', placeholder: '如：张先生' },
    { name: '客户联系方式', key: 'customer_contact', type: 'text', placeholder: '手机号或座机' },
    { name: '投诉/建议内容', key: 'content', type: 'textarea', required: true, voice: true, placeholder: '请客观记录客户反馈的具体情况...' },
    { name: '涉及金额(元)', key: 'amount', type: 'number', placeholder: '如不涉及可留空' },
    { name: '严重等级', key: 'severity', type: 'select', widget: 'chips', options: ['一般', '较重', '严重', '重大'], required: true },
    { name: '受理人', key: 'handler', type: 'select', widget: 'chips', options: ['大堂经理-张主管', '客户经理-陈经理', '网点负责人-王主任'], required: true }
  ],
  em: [
    { name: '事件类型', key: 'type', type: 'select', widget: 'chips', options: ['系统故障', '安全事故', '自然灾害', '客户群体事件', '监管检查', '舆情事件', '其他'], required: true },
    { name: '事件等级', key: 'level', type: 'select', widget: 'chips', options: ['一般', '较大', '重大', '特别重大'], required: true },
    { name: '发生时间', key: 'occur_time', type: 'datetime-local', required: true },
    { name: '事件描述', key: 'desc', type: 'textarea', required: true, voice: true, placeholder: '请客观描述事件经过...' },
    { name: '已采取措施', key: 'actions', type: 'textarea', voice: true, placeholder: '当前已采取的应急处置措施...' },
    { name: '上报人员', key: 'reporter', type: 'select', widget: 'chips', options: ['支行行长-周行长', '分行应急办', '总行安保部'], required: true }
  ]
};

export const STATUS_META = {
  pending: { label: '待审批', tone: 'warning', color: '#B87D14', bg: '#FDF6E7' },
  processing: { label: '进行中', tone: 'info', color: '#1F5199', bg: '#EDF3FC' },
  approved: { label: '已通过', tone: 'success', color: '#1D7A56', bg: '#EAF6F1' },
  done: { label: '已完成', tone: 'success', color: '#1D7A56', bg: '#EAF6F1' },
  rejected: { label: '已驳回', tone: 'danger', color: '#B93838', bg: '#FCEEEE' },
  cancelled: { label: '已撤销', tone: 'muted', color: '#6E7A8A', bg: '#F0F2F5' }
};

/**
 * 提取工单对应的审批人/受理人/上报人员名称（简化匹配）
 */
export function resolveReviewerName(type, fields = {}) {
  if (type === 'dr') return '部门负责人-刘经理';
  if (type === 'cc') return fields.handler || '大堂经理-张主管';
  if (type === 'em') return fields.reporter || '支行行长-周行长';
  if (type === 'seal' && fields.take_out?.startsWith('是')) {
    return fields.approver || '支行行长-周行长';
  }
  return fields.approver || '网点负责人-王主任';
}

/**
 * 从表单内容自动提炼简洁可读的工单标题
 */
export function buildOrderTitle(type, fields = {}) {
  const info = WORK_ORDER_TYPES[type];
  if (!info) return '网点业务工单';
  if (type === 'wc') {
    const t = fields.type || '员工外出';
    const dest = fields.destination ? `-${fields.destination}` : '';
    const shortReason = !dest && fields.reason ? `-${fields.reason.slice(0, 14)}` : '';
    return `${t}${dest}${shortReason}`;
  }
  if (type === 'mr') {
    const firstItem = (fields.items || '').split(/[，,\n]/)[0].trim();
    return firstItem ? `申领${firstItem.slice(0, 18)}` : `${fields.type || '物料'}申领`;
  }
  if (type === 'ia') {
    const d = (fields.desc || '').trim();
    return d ? d.slice(0, 22) : `${fields.dept || ''}${fields.type || '协助任务'}`;
  }
  if (type === 'dr') {
    const dev = fields.device_type || '网点设备';
    return `${dev}故障报修${fields.symptom ? '-' + fields.symptom.slice(0, 12) : ''}`;
  }
  if (type === 'seal') {
    const out = fields.take_out?.startsWith('是') ? '外带使用' : '行内使用';
    return `${fields.type || '印章证照'}${out}`;
  }
  if (type === 'cc') {
    const ctype = fields.type || '客户反馈';
    const brief = fields.content ? `-${fields.content.slice(0, 14)}` : '';
    return `客户投诉(${ctype})${brief}`;
  }
  if (type === 'em') {
    const etype = fields.type || '突发事件';
    const brief = fields.desc ? `-${fields.desc.slice(0, 14)}` : '';
    return `${etype}应急报告${brief}`;
  }
  return info.name;
}
