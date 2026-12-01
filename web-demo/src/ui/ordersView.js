import { WORK_ORDER_ORDER, WORK_ORDER_TYPES } from '../data/schema.js';
import { store } from '../engine/store.js';
import { icon } from './icons.js';
import { escapeHtml, renderOrderCard } from './orderCard.js';
import { openConfirmDialog, showToast } from './dialogs.js';

export function renderOrdersView(container, nav, params = {}) {
  let activeFilter = params.filter || 'all';
  let activeType = params.typeFilter || 'all';
  let keyword = '';

  const user = store.getCurrentUser();

  const renderList = () => {
    const allOrders = store.state.orders;
    const drafts = store.getAllDrafts();
    const pendingCount = allOrders.filter((o) => o.status === 'pending').length;

    const tabs = [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待审批', count: pendingCount },
      { key: 'processing', label: '进行中' },
      { key: 'done', label: '已完成' },
      { key: 'mine', label: '我发起的' },
      { key: 'collab', label: '我协办的' },
      { key: 'drafts', label: '草稿箱', count: drafts.length }
    ];

    const filterRow = container.querySelector('#orderFilterRow');
    filterRow.innerHTML = tabs
      .map(
        (t) => `
      <button type="button" class="filter-pill ${activeFilter === t.key ? 'is-active' : ''}" data-filter="${t.key}">
        <span>${t.label}</span>
        ${t.count ? `<span class="pill-count num">${t.count}</span>` : ''}
      </button>`
      )
      .join('');

    filterRow.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        renderList();
      });
    });

    const listWrap = container.querySelector('#ordersResultWrap');

    if (activeFilter === 'drafts') {
      if (drafts.length === 0) {
        listWrap.innerHTML = `
          <div class="empty-box">
            <div class="empty-icon">${icon('save', 24)}</div>
            <div style="font-size:14px;font-weight:600;color:var(--ink-primary);">暂无保存的草稿</div>
            <p style="font-size:12.5px;margin-top:4px;">填写表单时点击“保存草稿”，可在此随时续填</p>
          </div>`;
        return;
      }
      listWrap.innerHTML = drafts
        .map((d) => {
          const info = WORK_ORDER_TYPES[d.type];
          return `
            <div class="order-card" style="cursor:default;">
              <div class="order-card-head">
                <span class="type-pill" style="color:${info.accent};background:${info.accentBg};">
                  ${icon(info.icon, 13)} ${escapeHtml(info.name)}
                </span>
                <span style="font-size:11px;color:var(--ink-muted);">${escapeHtml(d.updatedAt)}</span>
              </div>
              <div style="font-size:12.5px;color:var(--ink-secondary);margin-bottom:10px;">
                已暂存 ${Object.values(d.fields || {}).filter(Boolean).length} 项字段
              </div>
              <div class="btn-row">
                <button type="button" class="btn btn-danger-outline btn-sm" data-del-draft="${d.type}">删除草稿</button>
                <button type="button" class="btn btn-primary btn-sm" data-open-draft="${d.type}">继续填写</button>
              </div>
            </div>`;
        })
        .join('');

      listWrap.querySelectorAll('[data-open-draft]').forEach((b) => {
        b.addEventListener('click', () => nav.go('form', { type: b.dataset.openDraft, fromDraft: true }));
      });
      listWrap.querySelectorAll('[data-del-draft]').forEach((b) => {
        b.addEventListener('click', () => {
          const t = b.dataset.delDraft;
          openConfirmDialog({
            title: '删除草稿',
            message: '确定删除该份本地草稿吗？删除后无法恢复。',
            confirmLabel: '确认删除',
            danger: true,
            onConfirm: () => {
              store.deleteDraft(t);
              showToast('已删除草稿');
              renderList();
            }
          });
        });
      });
      return;
    }

    let list = [...allOrders];
    if (activeFilter === 'pending') list = list.filter((o) => o.status === 'pending');
    else if (activeFilter === 'processing') list = list.filter((o) => o.status === 'processing');
    else if (activeFilter === 'done') list = list.filter((o) => o.status === 'done' || o.status === 'approved');
    else if (activeFilter === 'mine') list = store.getMySubmitted(user);
    else if (activeFilter === 'collab') list = store.getMyCollaborated(user);

    if (activeType !== 'all') {
      list = list.filter((o) => o.type === activeType);
    }

    if (keyword) {
      const kw = keyword.toLowerCase();
      list = list.filter(
        (o) =>
          o.title.toLowerCase().includes(kw) ||
          o.id.toLowerCase().includes(kw) ||
          (o.submitter || '').toLowerCase().includes(kw) ||
          (WORK_ORDER_TYPES[o.type]?.name || '').toLowerCase().includes(kw)
      );
    }

    if (list.length === 0) {
      listWrap.innerHTML = `
        <div class="empty-box">
          <div class="empty-icon">${icon('orders', 24)}</div>
          <div style="font-size:14px;font-weight:600;color:var(--ink-primary);">暂无符合条件的工单</div>
          <p style="font-size:12.5px;margin-top:4px;">可切换筛选条件，或使用底部 AI 语音快速创建新工单</p>
        </div>`;
      return;
    }

    listWrap.innerHTML = list.map((o) => renderOrderCard(o, { currentUser: user })).join('');
    listWrap.querySelectorAll('[data-order-id]').forEach((card) => {
      const go = () => nav.go('detail', { orderId: card.dataset.orderId });
      card.addEventListener('click', go);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go();
        }
      });
    });
  };

  container.innerHTML = `
    <div class="screen-enter">
      <div class="sticky-filter-bar">
        <div class="search-box">
          <span style="color:var(--ink-muted);display:inline-flex;">${icon('search', 16)}</span>
          <input id="orderSearchInput" type="search" placeholder="搜索工单编号、标题、提交人…" aria-label="搜索工单">
        </div>
        <div class="filter-scroll" id="orderFilterRow" style="margin-bottom:8px;"></div>
        <div class="filter-scroll" id="orderTypeRow">
          <button type="button" class="preset-pill ${activeType === 'all' ? 'is-selected' : ''}" data-type-filter="all" style="${activeType === 'all' ? 'background:var(--gold-100);color:var(--gold-700);font-weight:600;' : ''}">全部类型</button>
          ${WORK_ORDER_ORDER.map((k) => {
            const t = WORK_ORDER_TYPES[k];
            const active = activeType === k;
            return `<button type="button" class="preset-pill" data-type-filter="${k}" style="${active ? 'background:var(--gold-100);color:var(--gold-700);font-weight:600;' : ''}">${escapeHtml(t.shortName)}</button>`;
          }).join('')}
        </div>
      </div>

      <div class="screen-pad" id="ordersResultWrap"></div>
    </div>
  `;

  container.querySelector('#orderSearchInput').addEventListener('input', (e) => {
    keyword = e.target.value.trim();
    renderList();
  });

  container.querySelectorAll('[data-type-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeType = btn.dataset.typeFilter;
      container.querySelectorAll('[data-type-filter]').forEach((b) => {
        const on = b.dataset.typeFilter === activeType;
        b.style.background = on ? 'var(--gold-100)' : '';
        b.style.color = on ? 'var(--gold-700)' : '';
        b.style.fontWeight = on ? '600' : '';
      });
      renderList();
    });
  });

  renderList();
}
