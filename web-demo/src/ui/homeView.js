import { WORK_ORDER_ORDER, WORK_ORDER_TYPES } from '../data/schema.js';
import { store } from '../engine/store.js';
import { icon } from './icons.js';
import { escapeHtml, renderOrderCard } from './orderCard.js';
import { openVoiceDialog } from './dialogs.js';

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 11) return '上午好';
  if (h < 14) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

export function renderHomeView(container, nav) {
  const user = store.getCurrentUser();
  const metrics = store.getMetrics();
  const myPending = store.getPendingApprovals(user);
  const drafts = store.getAllDrafts();
  const recentOrders = store.state.orders.slice(0, 4);

  const quickPrompts = [
    { label: '拜访客户外出', text: WORK_ORDER_TYPES.wc.samplePrompt },
    { label: '申领打印纸耗材', text: WORK_ORDER_TYPES.mr.samplePrompt },
    { label: '叫号机故障报修', text: WORK_ORDER_TYPES.dr.samplePrompt },
    { label: '合同章外带审批', text: WORK_ORDER_TYPES.seal.samplePrompt }
  ];

  container.innerHTML = `
    <div class="screen-enter">
      <!-- 私行蓝金弧面头卡 -->
      <section class="home-header-band">
        <div class="home-user-bar">
          <div>
            <div class="home-greeting">${getTimeGreeting()}，${escapeHtml(user.name)}</div>
            <div class="home-branch">${escapeHtml(user.branch)} · ${escapeHtml(user.role)}（${escapeHtml(user.empNo)}）</div>
          </div>
          <button type="button" class="role-pill-btn" id="homeRoleSwitchBtn" aria-label="切换演示岗位角色">
            ${icon('switchUser', 13)}
            <span>切岗位</span>
          </button>
        </div>

        <div class="kpi-strip">
          <button type="button" class="kpi-cell" data-kpi="pending">
            <div class="kpi-val num">${metrics.pending}</div>
            <div class="kpi-label">待审批</div>
          </button>
          <button type="button" class="kpi-cell" data-kpi="processing">
            <div class="kpi-val num">${metrics.processing}</div>
            <div class="kpi-label">进行中</div>
          </button>
          <button type="button" class="kpi-cell" data-kpi="done">
            <div class="kpi-val num">${metrics.monthDone}</div>
            <div class="kpi-label">本月完成</div>
          </button>
          <button type="button" class="kpi-cell" data-kpi="stats">
            <div class="kpi-val num">${metrics.timelyRate}<small>%</small></div>
            <div class="kpi-label">及时处理率</div>
          </button>
        </div>
      </section>

      <!-- 悬浮式 AI 语音极简录入舱 -->
      <section class="ai-capsule-card" aria-label="AI语音一句话建单">
        <div class="ai-capsule-head">
          <div class="ai-capsule-title">
            <span style="color:var(--gold-600);display:inline-flex;">${icon('sparkle', 17)}</span>
            <span>一句话智能建单</span>
          </div>
          <span class="ai-spark-badge">${icon('mic', 11)} 语音 + AI 自动填表</span>
        </div>

        <div class="ai-input-dock">
          <input
            id="homeAiInput"
            class="ai-dock-input"
            type="text"
            placeholder="说或输入需求，如：明天下午去财富广场拜访张总…"
            aria-label="输入工单需求让AI自动识别"
          >
          <button type="button" class="ai-mic-trigger" id="homeVoiceBtn" aria-label="语音一句话建单">
            ${icon('mic', 18)}
          </button>
          <button type="button" class="ai-send-trigger" id="homeAiSendBtn" aria-label="发送给AI识别">
            ${icon('send', 16)}
          </button>
        </div>

        <div class="ai-prompt-chips">
          ${quickPrompts
            .map(
              (p, i) => `
            <button type="button" class="ai-prompt-chip" data-prompt-idx="${i}">
              <span style="color:var(--gold-600);display:inline-flex;">${icon('sparkle', 11)}</span>
              <span>${escapeHtml(p.label)}</span>
            </button>`
            )
            .join('')}
        </div>
      </section>

      ${
        drafts.length > 0
          ? `
        <div class="draft-banner">
          <div>
            <strong>有 ${drafts.length} 份未提交草稿</strong>
            <span style="margin-left:6px;color:var(--ink-secondary);">${escapeHtml(WORK_ORDER_TYPES[drafts[0].type]?.shortName || '')} · ${escapeHtml(drafts[0].updatedAt)}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="resumeDraftBtn">继续填写</button>
        </div>`
          : ''
      }

      ${
        myPending.length > 0
          ? `
        <div style="margin:0 16px 12px;">
          <button type="button" id="homePendingAlertBtn" class="card card-warm" style="width:100%;margin:0;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;text-align:left;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div style="width:36px;height:36px;border-radius:11px;background:var(--warn-bg);color:var(--warn);display:flex;align-items:center;justify-content:center;">
                ${icon('approval', 18)}
              </div>
              <div>
                <div style="font-size:13.5px;font-weight:600;color:var(--navy-900);">您有 <span class="num" style="color:var(--danger);">${myPending.length}</span> 笔工单待审批处理</div>
                <div style="font-size:11.5px;color:var(--ink-muted);">最新：${escapeHtml(myPending[0].title)}</div>
              </div>
            </div>
            <span style="color:var(--gold-700);font-size:12px;font-weight:600;display:inline-flex;align-items:center;">去处理 ${icon('chevronRight', 15)}</span>
          </button>
        </div>`
          : ''
      }

      <div class="screen-pad" style="padding-top:4px;">
        <!-- 7 大工单矩阵 -->
        <div class="section-head">
          <h2 class="section-title">快速发起工单</h2>
          <button type="button" class="section-link" id="homeGoAiLink">AI 对话助手 ${icon('chevronRight', 14)}</button>
        </div>

        <div class="biz-matrix">
          ${WORK_ORDER_ORDER.map((k) => {
            const t = WORK_ORDER_TYPES[k];
            return `
              <button type="button" class="biz-tile" data-form-type="${k}">
                <div class="biz-icon-box" style="background:${t.accentBg};color:${t.accent};">
                  ${icon(t.icon, 21)}
                </div>
                <span class="biz-tile-name">${escapeHtml(t.shortName)}</span>
                <span class="biz-tile-tag">${escapeHtml(t.modeLabel)}</span>
              </button>
            `;
          }).join('')}
          <button type="button" class="biz-tile" id="bizStatsTile">
            <div class="biz-icon-box" style="background:var(--navy-50);color:var(--navy-800);">
              ${icon('chart', 21)}
            </div>
            <span class="biz-tile-name">数据统计</span>
            <span class="biz-tile-tag">网点看板</span>
          </button>
        </div>

        <!-- 最近工单 -->
        <div class="section-head">
          <h2 class="section-title">最近工单动态</h2>
          <button type="button" class="section-link" id="homeViewAllOrders">查看全部 ${icon('chevronRight', 14)}</button>
        </div>

        <div id="homeRecentList">
          ${recentOrders.map((o) => renderOrderCard(o, { currentUser: user })).join('')}
        </div>
      </div>
    </div>
  `;

  // 事件绑定
  container.querySelector('#homeRoleSwitchBtn').addEventListener('click', () => nav.openRoleSwitch());

  container.querySelectorAll('[data-kpi]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.kpi;
      if (k === 'stats') nav.go('stats');
      else nav.go('orders', { filter: k });
    });
  });

  const aiInput = container.querySelector('#homeAiInput');
  const launchAiWithText = (txt) => {
    nav.go('ai-chat', { initialText: txt });
  };

  container.querySelector('#homeAiSendBtn').addEventListener('click', () => {
    launchAiWithText(aiInput.value.trim());
  });

  aiInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      launchAiWithText(aiInput.value.trim());
    }
  });

  container.querySelector('#homeVoiceBtn').addEventListener('click', () => {
    openVoiceDialog({
      title: '语音一句话建单',
      hint: '说完自动识别 7 类工单并预填全部字段，支持一屏直提',
      onResult: (txt) => launchAiWithText(txt)
    });
  });

  container.querySelectorAll('[data-prompt-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = quickPrompts[Number(btn.dataset.promptIdx)];
      if (item) launchAiWithText(item.text);
    });
  });

  container.querySelector('#resumeDraftBtn')?.addEventListener('click', () => {
    if (drafts[0]) nav.go('form', { type: drafts[0].type, fromDraft: true });
  });

  container.querySelector('#homePendingAlertBtn')?.addEventListener('click', () => {
    nav.go('approval');
  });

  container.querySelector('#homeGoAiLink').addEventListener('click', () => nav.go('ai-chat'));
  container.querySelector('#homeViewAllOrders').addEventListener('click', () => nav.go('orders'));
  container.querySelector('#bizStatsTile').addEventListener('click', () => nav.go('stats'));

  container.querySelectorAll('[data-form-type]').forEach((btn) => {
    btn.addEventListener('click', () => nav.go('form', { type: btn.dataset.formType }));
  });

  container.querySelectorAll('[data-order-id]').forEach((card) => {
    const go = () => nav.go('detail', { orderId: card.dataset.orderId });
    card.addEventListener('click', go);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });
}
