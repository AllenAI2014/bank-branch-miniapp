const { FORM_FIELDS, WORK_ORDER_TYPES, formatOffsetDate } = require('./schema');

/**
 * 原生小程序离线金融语义解析引擎（与 H5 演示版核心算法保持一致）
 */

const CN_NUM = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

function parseNum(s) {
  if (!s) return null;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  if (s === '十') return 10;
  return CN_NUM[s] !== undefined ? CN_NUM[s] : null;
}

function detectIntent(text) {
  const lower = text.toLowerCase();
  const scores = { wc: 0, mr: 0, ia: 0, dr: 0, seal: 0, cc: 0, em: 0 };
  const rules = {
    em: [[/突发|应急|停电|火灾|安全事故|群体事件|舆情|监管检查/, 6], [/上报|应急办|安保部/, 3]],
    seal: [[/印章|公章|合同章|合同专用章|财务章|法人章|营业执照|金融许可证|用印/, 6], [/外带|归还/, 3]],
    cc: [[/投诉|客诉|吞卡|服务态度|等待时间|业务差错|建议意见/, 6], [/先生|女士/, 2]],
    dr: [[/报修|坏了|故障|黑屏|卡纸|无法开机|维修/, 5], [/叫号机|atm|crs|打印机|监控|空调|终端/, 4]],
    mr: [[/物料|申领|耗材|打印纸|a4|签字笔|口罩|消毒液|防疫物资/, 5], [/\d+[箱盒包]|[一二两三四五六七八九十]+[箱盒包]/, 3]],
    ia: [[/协助|配合|帮忙|支持|对接/, 4], [/信息技术部|科技部|合规部|运营管理部|人力资源部|风险管理部|pos机|反洗钱/, 5]],
    wc: [[/外出|拜访|外勤|送材料|洽谈|参会/, 5], [/财富广场|财政局|步行|走路|自驾|公车/, 3]]
  };
  Object.keys(rules).forEach((k) => {
    rules[k].forEach(([re, w]) => {
      if (re.test(lower)) scores[k] += w;
    });
  });
  let best = null;
  let max = 0;
  Object.keys(scores).forEach((k) => {
    if (scores[k] > max) {
      max = scores[k];
      best = k;
    }
  });
  return max >= 3 ? { type: best, confidence: Math.min(98, 76 + max * 3) } : { type: null, confidence: 0 };
}

function parseOrder(text, prevDraft) {
  const clean = (text || '').trim();
  if (!clean) return { matched: false };
  const detected = detectIntent(clean);
  const type = detected.type || (prevDraft && prevDraft.type);
  if (!type) return { matched: false };

  const fields = prevDraft && prevDraft.type === type ? Object.assign({}, prevDraft.fields) : {};
  const d = /后天/.test(clean) ? formatOffsetDate(2) : /明天/.test(clean) ? formatOffsetDate(1) : formatOffsetDate(0);

  if (type === 'wc') {
    fields.type = /拜访/.test(clean) ? '客户拜访' : /送材料|报送/.test(clean) ? '材料报送' : /洽谈/.test(clean) ? '业务洽谈' : '客户拜访';
    fields.date = d;
    fields.time_from = /下午/.test(clean) ? '15:00' : '09:30';
    fields.time_to = /下午/.test(clean) ? '16:30' : '11:30';
    const dm = clean.match(/(?:去|前往|到)([^，,。；;\s]{2,14}?)(?:拜访|洽谈|送|开会|，|,|。|$)/);
    if (dm) fields.destination = dm[1];
    if (/走路|步行/.test(clean)) fields.transport = '步行';
    else if (/开车|自驾/.test(clean)) fields.transport = '自驾';
    else if (!fields.transport) fields.transport = '公共交通';
    fields.reason = clean;
    fields.approver = /赵行长/.test(clean) ? '支行分管-赵行长' : '网点负责人-王主任';
  } else if (type === 'mr') {
    fields.type = /防疫|口罩|消毒/.test(clean) ? '防疫物资' : /宣传/.test(clean) ? '宣传物料' : '办公耗材';
    fields.items = clean;
    const nums = clean.match(/(\d+|[一二两三四五六七八九十]+)\s*[箱盒包支套瓶]/g) || [];
    let sum = 0;
    nums.forEach((n) => {
      const m = n.match(/(\d+|[一二两三四五六七八九十]+)/);
      sum += parseNum(m && m[1]) || 1;
    });
    fields.total_qty = String(sum || 1);
    const am = clean.match(/(\d+)\s*[元块]/);
    if (am) fields.amount = am[1];
    fields.purpose = '网点日常办公与运营保障使用';
    fields.expected_date = formatOffsetDate(2);
    fields.urgency = /特急/.test(clean) ? '特急' : /急/.test(clean) ? '加急' : '普通';
    fields.approver = /陈主管/.test(clean) ? '财务审批-陈主管' : '网点负责人-王主任';
  } else if (type === 'ia') {
    fields.type = /系统|pos|网络|数据/i.test(clean) ? '系统协助' : '业务协助';
    fields.dept = /信息|科技|pos|网络/i.test(clean) ? '信息技术部' : /合规|反洗钱/.test(clean) ? '合规部' : '运营管理部';
    fields.desc = clean;
    fields.expected_date = d;
    fields.priority = /特急/.test(clean) ? '特急' : /急/.test(clean) ? '紧急' : '普通';
    fields.approver = /刘经理/.test(clean) ? '部门负责人-刘经理' : '网点负责人-王主任';
  } else if (type === 'dr') {
    fields.device_type = /叫号/.test(clean) ? '叫号机' : /atm|crs/i.test(clean) ? 'ATM/CRS' : /打印/.test(clean) ? '打印机' : '电脑/终端';
    fields.symptom = clean;
    fields.fault_time = `${d} 10:30`;
    fields.impact = /全网点|大厅/.test(clean) ? '影响全网点业务' : '仅影响单台设备';
    fields.urgency = /特急|立即|黑屏/.test(clean) ? '特急-立即处理' : /急/.test(clean) ? '紧急-4小时内' : '普通-24小时内';
  } else if (type === 'seal') {
    fields.type = /合同/.test(clean) ? '合同专用章' : /财务/.test(clean) ? '财务专用章' : /营业执照/.test(clean) ? '营业执照' : '行政公章';
    const isOut = /外带|带出|签约/.test(clean);
    fields.take_out = isOut ? '是-外带使用（需行长审批）' : '否-行内使用';
    fields.use_date = d;
    fields.return_date = d;
    fields.reason = clean;
    fields.approver = isOut || /周行长/.test(clean) ? '支行行长-周行长' : '网点负责人-王主任';
  } else if (type === 'cc') {
    fields.type = /等待|排队/.test(clean) ? '等待时间' : /吞卡|设施/.test(clean) ? '设施环境' : '服务态度';
    const cm = clean.match(/([\u4e00-\u9fa5]{1,2}(?:先生|女士))/);
    if (cm) fields.customer_name = cm[1];
    const pm = clean.match(/1[3-9]\d{9}/);
    if (pm) fields.customer_contact = pm[0];
    fields.content = clean;
    fields.severity = /重大/.test(clean) ? '重大' : /严重/.test(clean) ? '严重' : '一般';
    fields.handler = /王主任/.test(clean) ? '网点负责人-王主任' : '大堂经理-张主管';
  } else if (type === 'em') {
    fields.type = /停电|安全/.test(clean) ? '安全事故' : /系统/.test(clean) ? '系统故障' : '其他';
    fields.level = /特别重大/.test(clean) ? '特别重大' : /重大/.test(clean) ? '重大' : /较大/.test(clean) ? '较大' : '一般';
    fields.occur_time = `${d} 09:00`;
    fields.desc = clean;
    fields.reporter = /应急办/.test(clean) ? '分行应急办' : '支行行长-周行长';
  }

  const defs = FORM_FIELDS[type] || [];
  const extractedList = defs
    .filter((f) => fields[f.key])
    .map((f) => ({ key: f.key, name: f.name, value: fields[f.key] }));
  const missing = defs.filter((f) => f.required && !String(fields[f.key] || '').trim());

  return {
    matched: true,
    type,
    typeInfo: WORK_ORDER_TYPES[type],
    confidence: detected.confidence || 90,
    fields,
    extractedList,
    missing
  };
}

module.exports = { parseOrder };
