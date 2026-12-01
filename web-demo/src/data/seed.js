/**
 * 预置高真实感银行网点工单演示数据
 * 涵盖全部 7 类工单与所有流转状态，保证开箱即有饱满的列表、审批与统计图表效果。
 */

export function createSeedOrders() {
  const today = formatLocalDate(new Date());
  const d1 = formatOffsetDate(-1);
  const d2 = formatOffsetDate(-2);
  const d3 = formatOffsetDate(-3);
  const d4 = formatOffsetDate(-5);

  return [
    {
      id: 'WC202612010052',
      type: 'wc',
      title: '客户拜访-区财政局',
      status: 'pending',
      date: today,
      time: '13:00',
      submitterId: 'u_external_zl',
      submitter: '张丽',
      submitterRole: '对公客户经理',
      reviewer: '网点负责人-王主任',
      collaborators: ['李明'],
      fields: {
        type: '客户拜访',
        date: today,
        time_from: '14:00',
        time_to: '16:30',
        destination: '区财政局预算科306室',
        transport: '公共交通',
        companions: '李明',
        reason: '回访区财政局专项资金托管账户续约及年末对账方案沟通',
        approver: '网点负责人-王主任'
      },
      timeline: [
        { title: '工单提交', desc: '张丽发起员工外出工单', time: `${today} 13:00`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'MR202612010053',
      type: 'mr',
      title: '申领防疫物资-口罩消毒液',
      status: 'pending',
      date: today,
      time: '11:30',
      submitterId: 'u_external_wq',
      submitter: '王强',
      submitterRole: '综合柜员',
      reviewer: '网点负责人-王主任',
      collaborators: [],
      fields: {
        type: '防疫物资',
        items: '医用外科口罩 10盒、免洗酒精消毒凝胶 12瓶',
        total_qty: '22',
        amount: '420',
        purpose: '营业大厅便民服务台及现金柜台日常消杀补给',
        expected_date: formatOffsetDate(2),
        urgency: '加急',
        approver: '网点负责人-王主任'
      },
      timeline: [
        { title: '工单提交', desc: '王强发起物料申领工单', time: `${today} 11:30`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'IA202612010054',
      type: 'ia',
      title: '协助完成监管报表填报',
      status: 'pending',
      date: today,
      time: '10:00',
      submitterId: 'u_external_cf',
      submitter: '陈芳',
      submitterRole: '运营主管',
      reviewer: '网点负责人-王主任',
      collaborators: ['李明'],
      fields: {
        type: '资料办理',
        dept: '运营管理部',
        contact: '孙科长',
        desc: '年末监管反洗钱与大额交易台账核对，需运营管理部协助导出四季度异常客户明细并盖章复核',
        expected_date: formatOffsetDate(1),
        priority: '紧急',
        related: 'IA202611280041',
        approver: '网点负责人-王主任'
      },
      timeline: [
        { title: '工单提交', desc: '陈芳发起行内协助任务工单', time: `${today} 10:00`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'WC202612010050',
      type: 'wc',
      title: '客户拜访-财富广场张总',
      status: 'pending',
      date: today,
      time: '15:00',
      submitterId: 'u_liming',
      submitter: '李明',
      submitterRole: '客户经理',
      reviewer: '网点负责人-王主任',
      collaborators: [],
      fields: {
        type: '客户拜访',
        date: today,
        time_from: '15:30',
        time_to: '17:00',
        destination: '财富广场A座20楼',
        transport: '步行',
        companions: '无',
        reason: '拜访私行高净值客户张总，洽谈年末稳健理财与家族信托资产配置方案',
        approver: '网点负责人-王主任'
      },
      timeline: [
        { title: '工单提交', desc: '李明通过 AI 语音创建员工外出工单', time: `${today} 15:00`, state: 'done' },
        { title: '等待审批', desc: '待 网点负责人-王主任 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'SE202612010055',
      type: 'seal',
      title: '合同专用章外带使用-高新区签约',
      status: 'pending',
      date: today,
      time: '09:40',
      submitterId: 'u_liming',
      submitter: '李明',
      submitterRole: '客户经理',
      reviewer: '支行行长-周行长',
      collaborators: ['王主任'],
      fields: {
        type: '合同专用章',
        reason: '赴高新科技园与科创贷授信企业现场签署最高额授信协议及抵押合同（需双人押运）',
        take_out: '是-外带使用（需行长审批）',
        use_date: formatOffsetDate(1),
        return_date: formatOffsetDate(1),
        destination: '高新科技园创新大厦8楼',
        approver: '支行行长-周行长'
      },
      timeline: [
        { title: '工单提交', desc: '李明发起印章外带申请（触发行长级审批规则）', time: `${today} 09:40`, state: 'done' },
        { title: '等待行长审批', desc: '待 支行行长-周行长 审批', time: '处理中', state: 'current' }
      ]
    },
    {
      id: 'DR202612010051',
      type: 'dr',
      title: '叫号机故障报修-大厅屏幕黑屏',
      status: 'processing',
      date: today,
      time: '10:30',
      submitterId: 'u_liming',
      submitter: '李明',
      submitterRole: '客户经理',
      reviewer: '部门负责人-刘经理',
      collaborators: ['张主管'],
      fields: {
        device_type: '叫号机',
        device_id: 'EQ-CD-2024-018',
        symptom: '营业大厅主叫号机屏幕黑屏，无法显示取号界面，断电重启两次均无效',
        fault_time: `${today}T10:15`,
        impact: '影响全网点业务',
        urgency: '特急-立即处理'
      },
      timeline: [
        { title: '报修派单', desc: '李明提交设备故障报修（特急）', time: `${today} 10:30`, state: 'done' },
        { title: '已受理派工', desc: '部门负责人-刘经理 已指派工程师上门检测', time: `${today} 10:42`, state: 'done' },
        { title: '维修处置中', desc: '正在更换主板供电模块，大堂经理张主管现场协办', time: '进行中', state: 'current' }
      ]
    },
    {
      id: 'MR202611300049',
      type: 'mr',
      title: '申领A4打印纸及办公耗材',
      status: 'done',
      date: d1,
      time: '14:00',
      submitterId: 'u_liming',
      submitter: '李明',
      submitterRole: '客户经理',
      reviewer: '网点负责人-王主任',
      collaborators: [],
      fields: {
        type: '办公耗材',
        items: 'A4打印纸（70g）3箱、黑色中性签字笔 2盒、凭证装订机铆管 5包',
        total_qty: '10',
        amount: '350',
        purpose: '理财签约区与柜面日常回单打印耗材补充',
        expected_date: today,
        urgency: '普通',
        approver: '网点负责人-王主任'
      },
      timeline: [
        { title: '工单提交', desc: '李明提交物料申领工单', time: `${d1} 14:00`, state: 'done' },
        { title: '审批通过', desc: '网点负责人-王主任：同意申领，注意勤俭办公', time: `${d1} 15:10`, state: 'done' },
        { title: '领用完成', desc: '行政库房已签收配送并归档', time: `${d1} 17:20`, state: 'done' }
      ]
    },
    {
      id: 'IA202611290048',
      type: 'ia',
      title: '反洗钱系统数据导出协助',
      status: 'processing',
      date: d2,
      time: '09:20',
      submitterId: 'u_external_cf',
      submitter: '陈芳',
      submitterRole: '运营主管',
      reviewer: '部门负责人-刘经理',
      collaborators: ['李明', '王主任'],
      fields: {
        type: '系统协助',
        dept: '信息技术部',
        contact: '周工程师',
        desc: '协助导出本网点近三月高风险等级客户交易流水统计报表，用于季度合规自查',
        expected_date: formatOffsetDate(1),
        priority: '普通',
        related: '',
        approver: '部门负责人-刘经理'
      },
      timeline: [
        { title: '工单提交', desc: '陈芳发起行内协助工单', time: `${d2} 09:20`, state: 'done' },
        { title: '审批通过', desc: '部门负责人-刘经理 审核通过并派发信息技术部', time: `${d2} 11:05`, state: 'done' },
        { title: '协同处理中', desc: '信息技术部脱敏导出中，李明协办核验数据口径', time: '进行中', state: 'current' }
      ]
    },
    {
      id: 'CC202611280046',
      type: 'cc',
      title: '客户投诉(设备故障)-ATM吞卡处理',
      status: 'pending',
      date: d3,
      time: '11:00',
      submitterId: 'u_external_wq',
      submitter: '王强',
      submitterRole: '综合柜员',
      reviewer: '大堂经理-张主管',
      collaborators: ['李明'],
      fields: {
        type: '设施环境',
        customer_name: '林女士',
        customer_contact: '139****6628',
        content: '客户在2号ATM机办理取现时因网络瞬断发生吞卡，情绪较焦急，希望尽快核验领回银行卡',
        amount: '3000',
        severity: '较重',
        handler: '大堂经理-张主管'
      },
      timeline: [
        { title: '投诉登记', desc: '王强登记客户投诉建议工单', time: `${d3} 11:00`, state: 'done' },
        { title: '等待受理', desc: '已指派 大堂经理-张主管 跟进安抚与核验处理', time: '待受理', state: 'current' }
      ]
    },
    {
      id: 'EM202611260045',
      type: 'em',
      title: '安全事故应急报告-网点突发停电',
      status: 'done',
      date: d4,
      time: '08:30',
      submitterId: 'u_liming',
      submitter: '李明',
      submitterRole: '客户经理',
      reviewer: '支行行长-周行长',
      collaborators: ['王主任', '张主管'],
      fields: {
        type: '安全事故',
        level: '较大',
        occur_time: `${d4}T08:20`,
        desc: '因市政电网线路检修故障，网点营业厅及自助银行于8:20突发停电，UPS备用电源自动切入支撑核心终端',
        actions: '已立即启动应急照明，安保人员把守出入口，大堂经理张主管向等候客户说明情况并引导至周边网点，同步联系物业与供电局抢修',
        reporter: '支行行长-周行长'
      },
      timeline: [
        { title: '应急直报', desc: '李明提交突发事件应急报告，直报支行行长-周行长', time: `${d4} 08:30`, state: 'done' },
        { title: '领导批示', desc: '支行行长-周行长：注意金库与安防监控供电，恢复供电后全面巡检设备', time: `${d4} 08:36`, state: 'done' },
        { title: '解除应急并归档', desc: '09:45 供电全面恢复，业务运行正常，已完成复盘归档', time: `${d4} 10:15`, state: 'done' }
      ]
    }
  ];
}

export function formatLocalDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatOffsetDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatLocalDate(d);
}

export function formatLocalTime(d = new Date()) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
