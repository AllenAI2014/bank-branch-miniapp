import { FORM_FIELDS, WORK_ORDER_TYPES } from '../data/schema.js';
import { formatOffsetDate } from '../data/seed.js';

/**
 * 网点赋能工具 · 智能语义解析引擎（纯前端离线可用 + 可选 OpenAI 兼容端点增强）
 * 支持：
 * 1. 7 大工单类型意图精准分类与加权评分
 * 2. 中文日期/时间段、中文数字/金额、设备/部门/印章/外带/审批人细粒度实体提取
 * 3. 多轮追补增量合并（如第一句说外出，第二句补“走路去，找王主任”）
 * 4. 自动检测缺失必填项，引导一屏极简补全提交
 */

const CN_NUM_MAP = {
  零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10
};

function parseChineseNum(str) {
  if (!str) return null;
  if (/^\d+$/.test(str)) return parseInt(str, 10);
  if (str === '十') return 10;
  if (str.length === 2 && str.startsWith('十')) {
    return 10 + (CN_NUM_MAP[str[1]] || 0);
  }
  if (str.length === 2 && str.endsWith('十')) {
    return (CN_NUM_MAP[str[0]] || 1) * 10;
  }
  if (str.length === 3 && str[1] === '十') {
    return (CN_NUM_MAP[str[0]] || 1) * 10 + (CN_NUM_MAP[str[2]] || 0);
  }
  return CN_NUM_MAP[str] ?? null;
}

function extractDateFromText(text) {
  if (/大后天/.test(text)) return { value: formatOffsetDate(3), conf: 94 };
  if (/后天/.test(text)) return { value: formatOffsetDate(2), conf: 95 };
  if (/明天|明日/.test(text)) return { value: formatOffsetDate(1), conf: 96 };
  if (/今天|今日|待会儿|马上|刚刚|现在/.test(text)) return { value: formatOffsetDate(0), conf: 92 };
  const md = text.match(/(\d{1,2})月(\d{1,2})[日号]/);
  if (md) {
    const year = new Date().getFullYear();
    const m = String(md[1]).padStart(2, '0');
    const d = String(md[2]).padStart(2, '0');
    return { value: `${year}-${m}-${d}`, conf: 95 };
  }
  return null;
}

function extractTimeRangeFromText(text) {
  let isPM = /下午|傍晚|晚上/.test(text);
  const isAM = /上午|早上|清晨/.test(text);

  const normalizeHour = (h, forcePM = false) => {
    let hour = h;
    if ((isPM || forcePM) && hour >= 1 && hour <= 11) hour += 12;
    return String(Math.min(23, Math.max(0, hour))).padStart(2, '0');
  };

  // 匹配 “3点到4点半” / “14:00-16:00”
  const rangeMatch = text.match(
    /(\d{1,2}|[一二两三四五六七八九十]+)[点:：](\d{1,2}|半)?\s*(?:到|至|-|~)\s*(?:下午|上午)?(\d{1,2}|[一二两三四五六七八九十]+)[点:：](\d{1,2}|半)?/
  );
  if (rangeMatch) {
    const h1 = parseChineseNum(rangeMatch[1]);
    const m1 = rangeMatch[2] === '半' ? '30' : String(parseInt(rangeMatch[2] || '0', 10)).padStart(2, '0');
    const h2 = parseChineseNum(rangeMatch[3]);
    const m2 = rangeMatch[4] === '半' ? '30' : String(parseInt(rangeMatch[4] || '0', 10)).padStart(2, '0');
    if (h1 !== null && h2 !== null) {
      return {
        from: `${normalizeHour(h1)}:${m1}`,
        to: `${normalizeHour(h2, h2 < h1)}:${m2}`,
        conf: 93
      };
    }
  }

  // 匹配单个时间点，同时检查是否另有“预计X点半回/返回”
  const singleMatch = text.match(/(\d{1,2}|[一二两三四五六七八九十]+)[点:：](\d{1,2}|半)?/);
  if (singleMatch) {
    const h1 = parseChineseNum(singleMatch[1]);
    if (h1 !== null && h1 <= 23) {
      const m1 = singleMatch[2] === '半' ? '30' : String(parseInt(singleMatch[2] || '0', 10)).padStart(2, '0');
      const hh = parseInt(normalizeHour(h1), 10);

      let toStr = `${String(Math.min(22, hh + 2)).padStart(2, '0')}:${m1}`;
      let toConf = 88;
      const returnMatch = text.match(/(?:预计|大约|约)?(?:下午|晚上)?(\d{1,2}|[一二两三四五六七八九十]+)[点:：](\d{1,2}|半)?(?:左右)?(?:回|返回|结束)/);
      if (returnMatch) {
        const h2 = parseChineseNum(returnMatch[1]);
        const m2 = returnMatch[2] === '半' ? '30' : String(parseInt(returnMatch[2] || '0', 10)).padStart(2, '0');
        if (h2 !== null && h2 <= 23) {
          toStr = `${normalizeHour(h2, h2 < h1)}:${m2}`;
          toConf = 93;
        }
      }

      return {
        from: `${String(hh).padStart(2, '0')}:${m1}`,
        to: toStr,
        conf: toConf
      };
    }
  }

  if (isPM) return { from: '14:00', to: '16:30', conf: 78 };
  if (isAM) return { from: '09:30', to: '11:30', conf: 78 };
  return null;
}

function detectIntent(text) {
  const lower = text.toLowerCase();
  const scores = {
    wc: 0,
    mr: 0,
    ia: 0,
    dr: 0,
    seal: 0,
    cc: 0,
    em: 0
  };

  const rules = {
    em: [
      [/突发|应急|停电|火灾|地震|水浸|抢劫|群体事件|舆情|监管检查|安全事故|系统中断|断网全行/, 6],
      [/上报|应急办|安保部|特别重大|较大事件/, 3]
    ],
    seal: [
      [/印章|公章|合同章|合同专用章|财务章|财务专用章|法人章|营业执照|金融许可证|盖章|用印/, 6],
      [/外带|归还|证照/, 3]
    ],
    cc: [
      [/投诉|抱怨|不满|客诉|差评|吞卡|服务态度|等待时间|业务差错|建议意见/, 6],
      [/客户(?:张|王|李|赵|陈|林|刘|周|吴)(?:先生|女士|小姐)/, 3],
      [/受理人|严重等级|安抚/, 2]
    ],
    dr: [
      [/报修|坏了|故障|黑屏|卡纸|无法开机|蓝屏|失灵|报错|维修|修一下/, 5],
      [/叫号机|atm|crs|打印机|监控|空调|网络设备|终端|主机/, 4],
      [/影响全网点|影响部分业务|资产编号/, 3]
    ],
    mr: [
      [/物料|申领|耗材|打印纸|a4|签字笔|笔|墨盒|碳粉|宣传折页|宣传物料|口罩|消毒液|防疫物资|清洁用品/, 5],
      [/\d+箱|\d+盒|\d+包|\d+套|[一二两三四五六七八九十]+[箱盒包套瓶]/, 3],
      [/预估金额|期望送达|请领/, 3]
    ],
    ia: [
      [/协助|配合|帮忙|支持|对接|跨部门|协同/, 4],
      [/信息技术部|科技部|合规部|运营管理部|人力资源部|风险管理部/, 5],
      [/反洗钱|数据导出|pos机|监管报表|专项任务|培训支持/, 4]
    ],
    wc: [
      [/外出|拜访|外勤|出差|送材料|报送|洽谈|参会|去.*(?:拜访|见|签约|开会|送)/, 5],
      [/客户.*总|财富广场|财政局|步行|走路|自驾|公车|公共交通|同行/, 3]
    ]
  };

  for (const [type, list] of Object.entries(rules)) {
    for (const [regex, weight] of list) {
      if (regex.test(lower)) scores[type] += weight;
    }
  }

  let bestType = null;
  let bestScore = 0;
  for (const [type, s] of Object.entries(scores)) {
    if (s > bestScore) {
      bestScore = s;
      bestType = type;
    }
  }

  if (!bestType || bestScore < 3) {
    return { type: null, confidence: 0 };
  }

  const confidence = Math.min(98, 76 + bestScore * 3);
  return { type: bestType, confidence };
}

function extractFieldsForType(type, text) {
  const lower = text.toLowerCase();
  const fields = {};
  const confidences = {};
  const set = (key, val, conf = 85) => {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      fields[key] = String(val).trim();
      confidences[key] = conf;
    }
  };

  const dateObj = extractDateFromText(text);
  const timeObj = extractTimeRangeFromText(text);

  if (type === 'wc') {
    if (/拜访|见.*总|看客户/.test(text)) set('type', '客户拜访', 94);
    else if (/洽谈|谈判|签约/.test(text)) set('type', '业务洽谈', 92);
    else if (/送材料|报送|送资料|递交/.test(text)) set('type', '材料报送', 93);
    else if (/会议|参会|开会/.test(text)) set('type', '会议参会', 92);
    else if (/外勤|巡检|驻点/.test(text)) set('type', '外勤作业', 88);
    else set('type', '客户拜访', 76);

    set('date', dateObj ? dateObj.value : formatOffsetDate(0), dateObj ? dateObj.conf : 72);
    if (timeObj) {
      set('time_from', timeObj.from, timeObj.conf);
      set('time_to', timeObj.to, Math.max(75, timeObj.conf - 5));
    }

    const destMatch = text.match(/(?:去|前往|到)([^，,。；;\s]{2,18}?)(?:拜访|洽谈|送|开会|参加|签约|办理|，|,|。|$)/);
    if (destMatch) set('destination', destMatch[1], 89);
    else if (/财富广场/.test(text)) set('destination', '财富广场', 92);
    else if (/财政局/.test(text)) set('destination', '区财政局', 92);
    else if (/分行/.test(text)) set('destination', '分行本部', 90);

    if (/走路|步行/.test(text)) set('transport', '步行', 95);
    else if (/地铁|公交|打车|公共交通/.test(text)) set('transport', '公共交通', 92);
    else if (/公车|单位车/.test(text)) set('transport', '公车', 94);
    else if (/开车|自驾/.test(text)) set('transport', '自驾', 94);

    const compMatch = text.match(/(?:和|同|带|与)([\u4e00-\u9fa5]{2,4})(?:一起|同行)/);
    if (compMatch) set('companions', compMatch[1], 84);

    set('reason', text, 90);

    if (/赵行长/.test(text)) set('approver', '支行分管-赵行长', 95);
    else if (/王主任/.test(text)) set('approver', '网点负责人-王主任', 96);
    else set('approver', '网点负责人-王主任', 78);
  }

  if (type === 'mr') {
    if (/宣传|折页|海报|展架/.test(text)) set('type', '宣传物料', 94);
    else if (/碳粉|墨盒|色带|热敏纸|设备耗材/.test(text)) set('type', '设备耗材', 93);
    else if (/清洁|拖把|纸巾|洗手液/.test(text)) set('type', '清洁用品', 92);
    else if (/口罩|消毒|防疫|酒精/.test(text)) set('type', '防疫物资', 95);
    else set('type', '办公耗材', 88);

    // 提取明细与数量累加
    const itemMatches = [...text.matchAll(/(\d+|[一二两三四五六七八九十]+)\s*([箱盒包支套瓶份张本卷])\s*([\u4e00-\u9fa5A-Za-z0-9]{1,12})|([\u4e00-\u9fa5A-Za-z0-9]{2,12}?)\s*(\d+|[一二两三四五六七八九十]+)\s*([箱盒包支套瓶份张本卷])/g)];
    let qtySum = 0;
    const itemList = [];
    for (const m of itemMatches) {
      if (m[1] && m[3]) {
        const n = parseChineseNum(m[1]) || 1;
        qtySum += n;
        itemList.push(`${m[3]} ${n}${m[2]}`);
      } else if (m[4] && m[5]) {
        const n = parseChineseNum(m[5]) || 1;
        qtySum += n;
        itemList.push(`${m[4]} ${n}${m[6]}`);
      }
    }
    set('items', itemList.length > 0 ? itemList.join('、') : text, itemList.length > 0 ? 94 : 80);
    if (qtySum > 0) set('total_qty', String(qtySum), 92);

    const amtMatch = text.match(/(?:预估|大概|大约|约|金额)?\s*(\d+(?:\.\d+)?)\s*(?:元|块)/);
    if (amtMatch) set('amount', amtMatch[1], 93);

    const purposeMatch = text.match(/(?:用于|用途[是为]?|给)([^，,。；;]{3,28})/);
    set('purpose', purposeMatch ? purposeMatch[1] : '网点日常业务与运营保障使用', purposeMatch ? 88 : 74);

    set('expected_date', dateObj ? dateObj.value : formatOffsetDate(2), dateObj ? dateObj.conf : 74);

    if (/特急|立刻|马上/.test(text)) set('urgency', '特急', 94);
    else if (/加急|急|尽快/.test(text)) set('urgency', '加急', 92);
    else set('urgency', '普通', 82);

    if (/陈主管|财务/.test(text)) set('approver', '财务审批-陈主管', 94);
    else if (/赵行长/.test(text)) set('approver', '支行分管-赵行长', 94);
    else set('approver', '网点负责人-王主任', 80);
  }

  if (type === 'ia') {
    if (/系统|网络|pos|导出|数据|软件|科技/.test(lower)) set('type', '系统协助', 93);
    else if (/资料|报表|台账|盖章|证明/.test(text)) set('type', '资料办理', 91);
    else if (/培训|讲解|宣导/.test(text)) set('type', '培训支持', 92);
    else if (/专项/.test(text)) set('type', '专项任务', 90);
    else set('type', '业务协助', 84);

    if (/信息|科技|技术|it|系统|pos/.test(lower)) set('dept', '信息技术部', 94);
    else if (/合规|反洗钱|监管/.test(text)) set('dept', '合规部', 92);
    else if (/运营|核算|清算/.test(text)) set('dept', '运营管理部', 92);
    else if (/人力|人事|考勤/.test(text)) set('dept', '人力资源部', 92);
    else if (/风控|风险|授信/.test(text)) set('dept', '风险管理部', 92);
    else set('dept', '运营管理部', 72);

    const contactMatch = text.match(/(?:对接|找|联系)([\u4e00-\u9fa5]{2,4}(?:经理|主管|科长|工程师|老师))/);
    if (contactMatch) set('contact', contactMatch[1], 88);

    set('desc', text, 92);
    set('expected_date', dateObj ? dateObj.value : formatOffsetDate(1), dateObj ? dateObj.conf : 76);

    if (/特急|立刻|马上/.test(text)) set('priority', '特急', 94);
    else if (/紧急|急|尽快/.test(text)) set('priority', '紧急', 91);
    else set('priority', '普通', 80);

    const relMatch = text.match(/[A-Z]{2}\d{10,}/);
    if (relMatch) set('related', relMatch[0], 96);

    if (/刘经理/.test(text)) set('approver', '部门负责人-刘经理', 95);
    else set('approver', '网点负责人-王主任', 82);
  }

  if (type === 'dr') {
    if (/atm|crs|取款机|存取款/.test(lower)) set('device_type', 'ATM/CRS', 96);
    else if (/叫号/.test(text)) set('device_type', '叫号机', 96);
    else if (/打印|复印/.test(text)) set('device_type', '打印机', 95);
    else if (/电脑|终端|主机|显示器|键盘/.test(text)) set('device_type', '电脑/终端', 93);
    else if (/网络|路由器|交换机|wifi|断网/.test(lower)) set('device_type', '网络设备', 93);
    else if (/监控|摄像头/.test(text)) set('device_type', '监控设备', 94);
    else if (/空调|电器|灯|饮水机/.test(text)) set('device_type', '空调/电器', 92);
    else set('device_type', '其他', 75);

    const devId = text.match(/[A-Z]{2,}[-_A-Z0-9]{3,}/);
    if (devId) set('device_id', devId[0], 95);

    set('symptom', text, 92);

    const d = dateObj ? dateObj.value : formatOffsetDate(0);
    const t = timeObj ? timeObj.from : new Date().toTimeString().slice(0, 5);
    set('fault_time', `${d}T${t}`, dateObj || timeObj ? 88 : 74);

    if (/全网点|大厅|整个网点|全面/.test(text)) set('impact', '影响全网点业务', 93);
    else if (/部分|几个柜台|排队/.test(text)) set('impact', '影响部分业务', 88);
    else set('impact', '仅影响单台设备', 80);

    if (/特急|立即|马上|全网点|黑屏/.test(text)) set('urgency', '特急-立即处理', 93);
    else if (/紧急|急|尽快|4小时/.test(text)) set('urgency', '紧急-4小时内', 90);
    else set('urgency', '普通-24小时内', 82);
  }

  if (type === 'seal') {
    if (/合同/.test(text)) set('type', '合同专用章', 96);
    else if (/财务/.test(text)) set('type', '财务专用章', 96);
    else if (/法人|法定代表人/.test(text)) set('type', '法定代表人章', 95);
    else if (/营业执照/.test(text)) set('type', '营业执照', 96);
    else if (/金融许可证/.test(text)) set('type', '金融许可证', 96);
    else set('type', '行政公章', 86);

    const isTakeOut = /外带|带出|出去签|现场签|外出盖章/.test(text);
    set('take_out', isTakeOut ? '是-外带使用（需行长审批）' : '否-行内使用', isTakeOut ? 95 : 82);

    const useD = dateObj ? dateObj.value : formatOffsetDate(0);
    set('use_date', useD, dateObj ? dateObj.conf : 76);
    set('return_date', /当天归还|当日归还/.test(text) ? useD : useD, /当天|当日/.test(text) ? 94 : 78);

    const destMatch = text.match(/(?:去|带到|前往)([^，,。；;\s]{2,18}?)(?:签约|盖章|办理|使用|，|,|。|$)/);
    if (destMatch) set('destination', destMatch[1], 88);

    set('reason', text, 90);

    // 业务规则联动：外带默认推荐支行行长-周行长
    if (isTakeOut || /周行长|行长/.test(text)) {
      set('approver', '支行行长-周行长', 96);
    } else {
      set('approver', '网点负责人-王主任', 86);
    }
  }

  if (type === 'cc') {
    if (/态度|语气|冷漠|争吵/.test(text)) set('type', '服务态度', 94);
    else if (/差错|办错|扣错|失误|账务/.test(text)) set('type', '业务差错', 94);
    else if (/等待|排队|太慢|久/.test(text)) set('type', '等待时间', 95);
    else if (/理财|收益|产品|利率|基金|保险/.test(text)) set('type', '产品问题', 92);
    else if (/吞卡|atm|设施|环境|空调|卫生/.test(lower)) set('type', '设施环境', 92);
    else if (/建议|希望|优化/.test(text)) set('type', '建议意见', 90);
    else set('type', '服务态度', 74);

    const custMatch = text.match(/(?:客户)?([\u4e00-\u9fa5]{1,3}(?:先生|女士|小姐|总))/);
    if (custMatch) set('customer_name', custMatch[1], 92);

    const phoneMatch = text.match(/1[3-9]\d{9}/);
    if (phoneMatch) set('customer_contact', phoneMatch[0], 98);

    set('content', text, 92);

    const amtMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:万元|万|元|块)/);
    if (amtMatch) {
      const val = /万/.test(amtMatch[0]) ? String(parseFloat(amtMatch[1]) * 10000) : amtMatch[1];
      set('amount', val, 90);
    }

    if (/重大|监管|媒体|银保监/.test(text)) set('severity', '重大', 94);
    else if (/严重|升级|索赔/.test(text)) set('severity', '严重', 91);
    else if (/较重|吞卡|情绪激动/.test(text)) set('severity', '较重', 88);
    else set('severity', '一般', 82);

    if (/王主任/.test(text)) set('handler', '网点负责人-王主任', 94);
    else if (/陈经理/.test(text)) set('handler', '客户经理-陈经理', 94);
    else set('handler', '大堂经理-张主管', 86);
  }

  if (type === 'em') {
    if (/系统|核心|网络中断|宕机/.test(text)) set('type', '系统故障', 94);
    else if (/停电|火灾|安保|抢劫|跌倒|安全/.test(text)) set('type', '安全事故', 95);
    else if (/暴雨|台风|地震|水浸|自然灾害/.test(text)) set('type', '自然灾害', 95);
    else if (/群体|聚集|拉横幅|闹事/.test(text)) set('type', '客户群体事件', 94);
    else if (/监管|银监|人行|检查/.test(text)) set('type', '监管检查', 94);
    else if (/舆情|媒体|曝光|热搜/.test(text)) set('type', '舆情事件', 94);
    else set('type', '其他', 78);

    if (/特别重大/.test(text)) set('level', '特别重大', 96);
    else if (/重大/.test(text)) set('level', '重大', 94);
    else if (/较大/.test(text)) set('level', '较大', 94);
    else set('level', '一般', 80);

    const d = dateObj ? dateObj.value : formatOffsetDate(0);
    const t = timeObj ? timeObj.from : new Date().toTimeString().slice(0, 5);
    set('occur_time', `${d}T${t}`, 86);

    set('desc', text, 92);

    const actMatch = text.match(/(?:已采取|已启动|已经|目前已)([^，。；;]{3,40})/);
    if (actMatch) set('actions', actMatch[0], 90);

    if (/应急办|分行/.test(text)) set('reporter', '分行应急办', 95);
    else if (/安保部|总行/.test(text)) set('reporter', '总行安保部', 95);
    else set('reporter', '支行行长-周行长', 88);
  }

  return { fields, confidences };
}

/**
 * 计算当前工单的必填缺失项，用于引导用户一屏补齐
 */
export function getMissingRequiredFields(type, fields = {}) {
  const defs = FORM_FIELDS[type] || [];
  return defs.filter((f) => f.required && !String(fields[f.key] || '').trim());
}

/**
 * 本地解析入口（支持可选传入已有草稿 context 进行多轮追补合并）
 */
export function parseNaturalLanguageOrder(text, existingDraft = null) {
  const cleanText = (text || '').trim();
  if (!cleanText) return { matched: false };

  const detected = detectIntent(cleanText);
  let targetType = detected.type;
  let confidence = detected.confidence;

  // 若用户在多轮对话中追补细节（未重复工单大类关键词），沿用当前已识别工单类型并做增量合并
  if (!targetType && existingDraft?.type) {
    targetType = existingDraft.type;
    confidence = existingDraft.confidence || 90;
  }

  if (!targetType) {
    return { matched: false };
  }

  const extracted = extractFieldsForType(targetType, cleanText);
  const mergedFields = existingDraft && existingDraft.type === targetType
    ? { ...existingDraft.fields, ...extracted.fields }
    : extracted.fields;

  // 合并原因/描述，避免追补语句覆盖原长描述
  if (existingDraft && existingDraft.type === targetType) {
    const descKey = ['reason', 'desc', 'symptom', 'content'].find((k) => existingDraft.fields[k]);
    if (descKey && existingDraft.fields[descKey] && !existingDraft.fields[descKey].includes(cleanText)) {
      mergedFields[descKey] = `${existingDraft.fields[descKey]}；补充：${cleanText}`;
    }
  }

  const mergedConf = existingDraft && existingDraft.type === targetType
    ? { ...existingDraft.confidences, ...extracted.confidences }
    : extracted.confidences;

  const fieldDefs = FORM_FIELDS[targetType] || [];
  const extractedList = fieldDefs
    .filter((f) => mergedFields[f.key])
    .map((f) => ({
      key: f.key,
      name: f.name,
      value: mergedFields[f.key],
      conf: mergedConf[f.key] || 84
    }));

  const missing = getMissingRequiredFields(targetType, mergedFields);

  return {
    matched: true,
    type: targetType,
    typeInfo: WORK_ORDER_TYPES[targetType],
    confidence,
    fields: mergedFields,
    confidences: mergedConf,
    extractedList,
    missing,
    isFollowUp: Boolean(existingDraft && existingDraft.type === targetType)
  };
}

/**
 * 可选远程大模型增强（当用户在“我的-AI引擎设置”配置自有兼容端点时调用，失败自动降级到本地引擎）
 */
export async function parseOrderWithAI(text, existingDraft, aiConfig) {
  if (aiConfig?.mode === 'remote' && aiConfig.endpoint && aiConfig.apiKey) {
    try {
      const schemaSummary = Object.entries(FORM_FIELDS)
        .map(([k, list]) => `${k}(${WORK_ORDER_TYPES[k].name}): ${list.map((f) => `${f.key}:${f.name}`).join(',')}`)
        .join('\n');

      const res = await fetch(aiConfig.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aiConfig.apiKey}`
        },
        body: JSON.stringify({
          model: aiConfig.model || 'gpt-4o-mini',
          temperature: 0.1,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: `你是银行网点工单提取助手。仅从以下7类工单识别并提取JSON：{type, confidence, fields}。\n${schemaSummary}`
            },
            { role: 'user', content: text }
          ]
        })
      });

      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content;
        const parsed = JSON.parse(raw);
        if (parsed?.type && WORK_ORDER_TYPES[parsed.type]) {
          const localFallback = parseNaturalLanguageOrder(text, existingDraft);
          const mergedFields = {
            ...(existingDraft?.type === parsed.type ? existingDraft.fields : {}),
            ...(localFallback.matched && localFallback.type === parsed.type ? localFallback.fields : {}),
            ...(parsed.fields || {})
          };
          const fieldDefs = FORM_FIELDS[parsed.type] || [];
          return {
            matched: true,
            type: parsed.type,
            typeInfo: WORK_ORDER_TYPES[parsed.type],
            confidence: parsed.confidence || 95,
            fields: mergedFields,
            confidences: Object.fromEntries(Object.keys(mergedFields).map((k) => [k, 94])),
            extractedList: fieldDefs
              .filter((f) => mergedFields[f.key])
              .map((f) => ({ key: f.key, name: f.name, value: mergedFields[f.key], conf: 94 })),
            missing: getMissingRequiredFields(parsed.type, mergedFields),
            engineLabel: '云端大模型增强'
          };
        }
      }
    } catch {
      // 网络或密钥异常自动无感降级到本地金融 NLP 引擎
    }
  }

  const local = parseNaturalLanguageOrder(text, existingDraft);
  return { ...local, engineLabel: '内置金融语义引擎' };
}
