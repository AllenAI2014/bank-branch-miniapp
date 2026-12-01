/**
 * 网点赋能工具 · 演示员工账号与角色定义（无后端闭环演示）
 * 支持工号/手机号登录，及多角色无缝切换以体验“发起 → 审批/受理 → 办结”全流程。
 */

export const DEMO_USERS = [
  {
    id: 'u_liming',
    empNo: 'YH01028',
    phone: '13800138001',
    password: '123456',
    name: '李明',
    avatarText: '李',
    branch: '城东中心支行',
    role: '客户经理',
    roleTag: '一线发起 / 协办',
    matchNames: ['李明', '客户经理-李明'],
    canApproveAll: false,
    description: '可快速语音/AI发起7类工单、查看进度、撤销待审批工单及协同办理'
  },
  {
    id: 'u_wang',
    empNo: 'YH00105',
    phone: '13800138002',
    password: '123456',
    name: '王主任',
    avatarText: '王',
    branch: '城东中心支行',
    role: '网点负责人',
    roleTag: '核心审批人',
    matchNames: ['王主任', '网点负责人-王主任'],
    canApproveAll: true,
    description: '负责网点外出、物料、行内协助及常规用印的审批流转与统筹'
  },
  {
    id: 'u_zhou',
    empNo: 'YH00001',
    phone: '13800138003',
    password: '123456',
    name: '周行长',
    avatarText: '周',
    branch: '城东中心支行',
    role: '支行行长',
    roleTag: '高阶审批 / 应急督办',
    matchNames: ['周行长', '支行行长-周行长'],
    canApproveAll: true,
    description: '负责印章外带、重大事项审批及突发事件应急报告处置督办'
  },
  {
    id: 'u_zhang',
    empNo: 'YH00312',
    phone: '13800138004',
    password: '123456',
    name: '张主管',
    avatarText: '张',
    branch: '城东中心支行',
    role: '大堂经理',
    roleTag: '投诉受理 / 运维协办',
    matchNames: ['张主管', '大堂经理-张主管'],
    canApproveAll: false,
    description: '负责客户投诉建议受理跟进、大厅设备报修及日常协办事务'
  }
];

export function findUserByLogin(account, password) {
  const clean = (account || '').trim().toLowerCase();
  const user = DEMO_USERS.find(
    (u) =>
      u.empNo.toLowerCase() === clean ||
      u.phone === clean ||
      u.name === account?.trim()
  );
  if (!user) return { ok: false, message: '未找到该工号或手机号，可使用下方快捷演示账号登录' };
  if (password && password !== user.password) {
    return { ok: false, message: '演示密码为 123456，请核对后重试' };
  }
  return { ok: true, user };
}

export function getUserById(id) {
  return DEMO_USERS.find((u) => u.id === id) || DEMO_USERS[0];
}
