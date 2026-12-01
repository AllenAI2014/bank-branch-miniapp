import { STATUS_META, WORK_ORDER_TYPES } from '../data/schema.js';
import { icon } from './icons.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderOrderCard(order, { showActions = false, currentUser = null } = {}) {
  const typeInfo = WORK_ORDER_TYPES[order.type] || {
    name: order.type,
    shortName: order.type,
    icon: 'orders',
    accent: '#1E437A',
    accentBg: '#EDF3FC'
  };
  const st = STATUS_META[order.status] || STATUS_META.pending;
  const isMine = currentUser && (order.submitterId === currentUser.id || order.submitter === currentUser.name);

  return `
    <article class="order-card" data-order-id="${escapeHtml(order.id)}" tabindex="0" role="button" aria-label="查看工单 ${escapeHtml(order.title)}">
      <div class="order-card-head">
        <span class="type-pill" style="color:${typeInfo.accent};background:${typeInfo.accentBg};">
          ${icon(typeInfo.icon, 13)}
          <span>${escapeHtml(typeInfo.name)}</span>
        </span>
        <span class="status-pill" style="color:${st.color};background:${st.bg};">
          <span class="status-dot"></span>
          <span>${escapeHtml(st.label)}</span>
        </span>
      </div>
      <div class="order-card-title">${escapeHtml(order.title)}</div>
      <div class="order-card-meta">
        <span>${icon('calendar', 13)} <em class="num" style="font-style:normal;">${escapeHtml(order.date)} ${escapeHtml(order.time || '')}</em></span>
        <span>${icon('user', 13)} ${isMine ? '我发起' : escapeHtml(order.submitter || '同事')}</span>
        ${order.reviewer ? `<span>处理：${escapeHtml(order.reviewer.replace(/^.*?-/, ''))}</span>` : ''}
      </div>
      ${
        showActions
          ? `
        <div class="btn-row" style="margin-top:12px;" data-stop-card>
          <button type="button" class="btn btn-danger-outline btn-sm" data-quick-reject="${escapeHtml(order.id)}">驳回</button>
          <button type="button" class="btn btn-ok btn-sm" data-quick-approve="${escapeHtml(order.id)}">${icon('check', 14)} 通过</button>
        </div>`
          : ''
      }
    </article>
  `;
}
