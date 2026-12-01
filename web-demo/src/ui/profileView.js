import { store } from '../engine/store.js';
import { icon } from './icons.js';
import { escapeHtml } from './orderCard.js';
import { openAiConfigDialog, openConfirmDialog, showToast } from './dialogs.js';

export function renderProfileView(container, nav) {
  const user = store.getCurrentUser();
  const pendingCount = store.getPendingApprovals(user).length;
  const mineCount = store.getMySubmitted(user).length;
  const collabCount = store.getMyCollaborated(user).length;
  const draftCount = store.getAllDrafts().length;
  const aiLabel = store.state.aiConfig.mode === 'remote' ? '云端大模型增强' : '内置金融引擎';

  container.innerHTML = `
    <div class="screen-pad screen-enter">
      <!-- 员工蓝金信息卡 -->
      <section class="profile-hero">
        <div class="profile-row">
          <div class="avatar-circle lg">${escapeHtml(user.avatarText)}</div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:8px;">
              <h2 style="font-size:18px;color:#FFFFFF;">${escapeHtml(user.name)}</h2>
              <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(216,184,128,0.2);color:var(--gold-300);border:1px solid rgba(216,184,128,0.35);">
                ${escapeHtml(user.role)}
              </span>
            </div>
            <div style="font-size:12.5px;color:var(--ink-on-dark-muted);margin-top:4px;">
              ${escapeHtml(user.branch)} · 工号 ${escapeHtml(user.empNo)}
            </div>
          </div>
        </div>
        <div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.12);display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11.5px;color:var(--ink-on-dark-muted);">${escapeHtml(user.roleTag)}</span>
          <button type="button" class="role-pill-btn" id="profileSwitchRoleBtn">
            ${icon('switchUser', 13)} 切换体验岗位
          </button>
        </div>
      </section>

      <!-- 我的业务入口（严格覆盖原 Demo 全部入口并补通协办/草稿） -->
      <section class="card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">我的业务</h3>
        </div>
        <div class="menu-list">
          <button type="button" class="menu-item" id="goMyApproval">
            <span class="menu-item-left"><span style="color:var(--warn);display:inline-flex;">${icon('approval', 18)}</span> 待我审批</span>
            <span class="menu-item-right">
              ${pendingCount > 0 ? `<span class="pill-count num">${pendingCount}</span>` : '<span>0 条</span>'}
              ${icon('chevronRight', 16)}
            </span>
          </button>

          <button type="button" class="menu-item" id="goMySubmitted">
            <span class="menu-item-left"><span style="color:var(--navy-700);display:inline-flex;">${icon('orders', 18)}</span> 我发起的</span>
            <span class="menu-item-right"><span class="num">${mineCount} 条</span> ${icon('chevronRight', 16)}</span>
          </button>

          <button type="button" class="menu-item" id="goMyCollab">
            <span class="menu-item-left"><span style="color:var(--ok);display:inline-flex;">${icon('handshake', 18)}</span> 我协办的</span>
            <span class="menu-item-right"><span class="num">${collabCount} 条</span> ${icon('chevronRight', 16)}</span>
          </button>

          <button type="button" class="menu-item" id="goMyDrafts">
            <span class="menu-item-left"><span style="color:var(--gold-600);display:inline-flex;">${icon('save', 18)}</span> 本地草稿箱</span>
            <span class="menu-item-right"><span class="num">${draftCount} 份</span> ${icon('chevronRight', 16)}</span>
          </button>

          <button type="button" class="menu-item" id="goMyStats">
            <span class="menu-item-left"><span style="color:var(--navy-900);display:inline-flex;">${icon('chart', 18)}</span> 数据统计</span>
            <span class="menu-item-right"><span>实时看板</span> ${icon('chevronRight', 16)}</span>
          </button>
        </div>
      </section>

      <!-- 演示系统设置 -->
      <section class="card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">工具与演示管理</h3>
        </div>
        <div class="menu-list">
          <button type="button" class="menu-item" id="goAiConfig">
            <span class="menu-item-left"><span style="color:var(--gold-600);display:inline-flex;">${icon('settings', 18)}</span> AI 语义引擎配置</span>
            <span class="menu-item-right"><span>${escapeHtml(aiLabel)}</span> ${icon('chevronRight', 16)}</span>
          </button>

          <button type="button" class="menu-item" id="resetDemoBtn">
            <span class="menu-item-left"><span style="color:var(--navy-700);display:inline-flex;">${icon('refresh', 18)}</span> 重置演示数据</span>
            <span class="menu-item-right"><span>恢复初始工单</span> ${icon('chevronRight', 16)}</span>
          </button>

          <button type="button" class="menu-item" id="logoutBtn">
            <span class="menu-item-left" style="color:var(--danger);"><span style="display:inline-flex;">${icon('logout', 18)}</span> 退出登录</span>
            <span class="menu-item-right">${icon('chevronRight', 16)}</span>
          </button>
        </div>
      </section>

      <p style="text-align:center;font-size:11.5px;color:var(--ink-muted);margin-top:14px;">
        网点赋能工具 · 经典私行蓝金重构版 v2.0（纯前端零部署演示）
      </p>
    </div>
  `;

  container.querySelector('#profileSwitchRoleBtn').addEventListener('click', () => nav.openRoleSwitch());
  container.querySelector('#goMyApproval').addEventListener('click', () => nav.go('approval'));
  container.querySelector('#goMySubmitted').addEventListener('click', () => nav.go('orders', { filter: 'mine' }));
  container.querySelector('#goMyCollab').addEventListener('click', () => nav.go('orders', { filter: 'collab' }));
  container.querySelector('#goMyDrafts').addEventListener('click', () => nav.go('orders', { filter: 'drafts' }));
  container.querySelector('#goMyStats').addEventListener('click', () => nav.go('stats'));

  container.querySelector('#goAiConfig').addEventListener('click', () => {
    openAiConfigDialog({
      aiConfig: store.state.aiConfig,
      onSave: (cfg) => {
        store.updateAiConfig(cfg);
        showToast(cfg.mode === 'remote' ? '已保存云端 AI 增强配置' : '已切换为内置金融语义引擎');
        renderProfileView(container, nav);
      }
    });
  });

  container.querySelector('#resetDemoBtn').addEventListener('click', () => {
    openConfirmDialog({
      title: '重置演示数据',
      message: '将恢复全部预置的 7 类银行网点工单与待审批数据，当前手动新增的演示工单会被清空。',
      confirmLabel: '确认重置',
      onConfirm: () => {
        store.resetDemoData();
        showToast('演示数据已恢复至初始状态');
        nav.refreshChrome();
        renderProfileView(container, nav);
      }
    });
  });

  container.querySelector('#logoutBtn').addEventListener('click', () => {
    openConfirmDialog({
      title: '退出当前账号',
      message: '退出后将返回银行员工登录页，您随时可以切换其他岗位重新登录。',
      confirmLabel: '退出登录',
      danger: true,
      onConfirm: () => {
        store.logout();
        showToast('已安全退出登录');
        nav.go('login');
      }
    });
  });
}
