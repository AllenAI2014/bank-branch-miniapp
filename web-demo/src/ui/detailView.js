import { FORM_FIELDS, STATUS_META, WORK_ORDER_TYPES } from '../data/schema.js';
import { store } from '../engine/store.js';
import { icon } from './icons.js';
import { escapeHtml } from './orderCard.js';
import { openConfirmDialog, showToast } from './dialogs.js';

export function renderDetailView(container, nav, params = {}) {
  const order = store.getOrderById(params.orderId);
  if (!order) {
    container.innerHTML = `
      <div class="screen-pad empty-box">
        <div class="empty-icon">${icon('alertCircle', 24)}</div>
        <div style="font-weight:600;color:var(--ink-primary);">未找到该工单记录</div>
        <button type="button" class="btn btn-primary btn-sm" style="margin-top:14px;" id="backOrdersBtn">返回工单列表</button>
      </div>`;
    container.querySelector('#backOrdersBtn').addEventListener('click', () => nav.go('orders'));
    return;
  }

  const user = store.getCurrentUser();
  const typeInfo = WORK_ORDER_TYPES[order.type] || { name: order.type, icon: 'orders', modeLabel: '业务工单' };
  const st = STATUS_META[order.status] || STATUS_META.pending;
  const fieldDefs = FORM_FIELDS[order.type] || [];

  const isReviewer = store.isReviewerFor(order, user);
  const isMine = order.submitterId === user.id || order.submitter === user.name;
  const canApprove = order.status === 'pending' && isReviewer;
  const canCancel = order.status === 'pending' && isMine;
  const canComplete = order.status === 'processing' && (isMine || isReviewer);

  const quickComments = ['同意按规办理', '准予外勤，注意安全', '同意申领，请做好登记', '情况已知悉，立即处置'];

  const kvItems = fieldDefs
    .filter((f) => {
      const v = order.fields?.[f.key];
      return v !== undefined && v !== null && String(v).trim() !== '';
    })
    .map((f) => {
      const v = String(order.fields[f.key]).replace('T', ' ');
      const isFull = f.type === 'textarea' || v.length > 16;
      const displayVal = f.key === 'amount' && /^\d/.test(v) ? `¥ ${v}` : v;
      return `
        <div class="detail-kv ${isFull ? 'is-full' : ''}">
          <span class="detail-kv-label">${escapeHtml(f.name)}</span>
          <span class="detail-kv-value">${escapeHtml(displayVal)}</span>
        </div>`;
    })
    .join('');

  container.innerHTML = `
    <div class="screen-pad screen-enter">
      <!-- 私行凭单卡片 -->
      <section class="voucher-card">
        <div class="voucher-banner">
          <div class="voucher-no-row">
            <span style="display:inline-flex;align-items:center;gap:5px;">
              ${icon(typeInfo.icon, 14)} ${escapeHtml(typeInfo.name)} · ${escapeHtml(typeInfo.modeLabel)}
            </span>
            <button type="button" id="copyOrderIdBtn" style="color:var(--gold-300);font-size:11.5px;display:inline-flex;align-items:center;gap:4px;min-block-size:24px;" aria-label="复制工单编号">
              <span class="num">${escapeHtml(order.id)}</span>
              ${icon('copy', 12)}
            </button>
          </div>
          <h2 class="voucher-title">${escapeHtml(order.title)}</h2>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;font-size:12px;color:var(--ink-on-dark-muted);">
            <span>提交人：${escapeHtml(order.submitter)}（${escapeHtml(order.submitterRole || '员工')}）</span>
            <span class="status-pill" style="color:${st.color};background:${st.bg};">
              <span class="status-dot"></span>${escapeHtml(st.label)}
            </span>
          </div>
        </div>

        <div class="voucher-body">
          <div class="detail-kv-grid">
            ${
              kvItems ||
              `<div class="detail-kv is-full"><span class="detail-kv-label">工单摘要</span><span class="detail-kv-value">${escapeHtml(order.title)}</span></div>`
            }
          </div>
          <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--border-subtle);display:flex;justify-content:space-between;font-size:11.5px;color:var(--ink-muted);">
            <span>当前审批/受理：${escapeHtml(order.reviewer || '网点负责人')}</span>
            <span class="num">${escapeHtml(order.date)} ${escapeHtml(order.time || '')}</span>
          </div>
        </div>
      </section>

      <!-- 流程跟踪时间线 -->
      <section class="card">
        <div class="section-head" style="margin-top:0;">
          <h3 class="section-title">流程跟踪</h3>
          <span style="font-size:11.5px;color:var(--ink-muted);">${order.timeline.length} 个节点</span>
        </div>
        <div class="timeline">
          ${order.timeline
            .map(
              (t) => `
            <div class="tl-item">
              <div class="tl-node ${escapeHtml(t.state || 'done')}">
                ${t.state === 'done' ? '✓' : t.state === 'rejected' ? '✕' : t.state === 'muted' ? '–' : '●'}
              </div>
              <div style="flex:1;">
                <div class="tl-title">${escapeHtml(t.title)}</div>
                <div class="tl-desc">${escapeHtml(t.desc)}</div>
                <div class="tl-time num">${escapeHtml(t.time)}</div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </section>

      <!-- 审批人处理面板 -->
      ${
        canApprove
          ? `
        <section class="card card-warm">
          <div class="section-head" style="margin-top:0;">
            <h3 class="section-title">审批处理</h3>
            <span style="font-size:11.5px;color:var(--gold-700);font-weight:600;">当前身份：${escapeHtml(user.name)}</span>
          </div>
          <div class="quick-preset-row">
            ${quickComments.map((c) => `<button type="button" class="preset-pill" data-quick-comment="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
          </div>
          <textarea id="detailApproveComment" class="field-textarea" placeholder="可选：输入审批意见或驳回原因…"></textarea>
          <div class="btn-row" style="margin-top:12px;">
            <button type="button" class="btn btn-danger-outline" id="detailRejectBtn">驳回工单</button>
            <button type="button" class="btn btn-ok" id="detailApproveBtn">${icon('check', 16)} 审批通过</button>
          </div>
        </section>`
          : ''
      }

      <!-- 非当前审批人查看待审批工单时的演示提示 -->
      ${
        order.status === 'pending' && !isReviewer
          ? `
        <section class="card" style="background:var(--navy-50);border-color:rgba(30,67,122,0.14);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="font-size:12.5px;color:var(--navy-900);">
              当前等待 <b>${escapeHtml(order.reviewer)}</b> 审批。演示时可一键切至该角色体验审批流！
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="detailSwitchRoleBtn" style="flex-shrink:0;">切岗位审批</button>
          </div>
        </section>`
          : ''
      }

      <!-- 进行中：确认办结归档 -->
      ${
        canComplete
          ? `
        <section class="card">
          <button type="button" class="btn btn-primary btn-block" id="detailCompleteBtn">
            ${icon('check', 16)} 确认任务已办结并归档
          </button>
        </section>`
          : ''
      }

      <!-- 发起人待审批：撤销工单 -->
      ${
        canCancel
          ? `
        <section class="card">
          <button type="button" class="btn btn-danger-outline btn-block" id="detailCancelBtn">
            撤销此工单申请
          </button>
        </section>`
          : ''
      }
    </div>
  `;

  container.querySelector('#copyOrderIdBtn').addEventListener('click', () => {
    navigator.clipboard?.writeText(order.id).catch(() => {});
    showToast(`已复制工单编号：${order.id}`);
  });

  container.querySelectorAll('[data-quick-comment]').forEach((b) => {
    b.addEventListener('click', () => {
      const area = container.querySelector('#detailApproveComment');
      if (area) area.value = b.dataset.quickComment;
    });
  });

  container.querySelector('#detailApproveBtn')?.addEventListener('click', () => {
    const comment = container.querySelector('#detailApproveComment')?.value.trim() || '';
    store.approveOrder(order.id, 'approve', comment);
    showToast('已审批通过，工单进入进行中');
    renderDetailView(container, nav, { orderId: order.id });
    nav.refreshChrome();
  });

  container.querySelector('#detailRejectBtn')?.addEventListener('click', () => {
    const comment = container.querySelector('#detailApproveComment')?.value.trim() || '';
    store.approveOrder(order.id, 'reject', comment);
    showToast('已驳回该工单');
    renderDetailView(container, nav, { orderId: order.id });
    nav.refreshChrome();
  });

  container.querySelector('#detailCompleteBtn')?.addEventListener('click', () => {
    openConfirmDialog({
      title: '确认办结归档',
      message: `确认「${order.title}」已完成全部办理流程并归档吗？`,
      confirmLabel: '确认办结',
      onConfirm: () => {
        store.completeOrder(order.id);
        showToast('工单已办结并归档');
        renderDetailView(container, nav, { orderId: order.id });
        nav.refreshChrome();
      }
    });
  });

  container.querySelector('#detailCancelBtn')?.addEventListener('click', () => {
    openConfirmDialog({
      title: '撤销工单',
      message: '确定要撤销该工单吗？撤销后将停止审批流程。',
      confirmLabel: '确认撤销',
      danger: true,
      onConfirm: () => {
        store.cancelOrder(order.id);
        showToast('工单已撤销');
        renderDetailView(container, nav, { orderId: order.id });
        nav.refreshChrome();
      }
    });
  });

  container.querySelector('#detailSwitchRoleBtn')?.addEventListener('click', () => {
    nav.openRoleSwitch();
  });
}
