import { store } from '../engine/store.js';
import { icon } from './icons.js';
import { escapeHtml, renderOrderCard } from './orderCard.js';
import { openRejectDialog, showToast } from './dialogs.js';

export function renderApprovalView(container, nav) {
  let subTab = 'pending'; // 'pending' | 'handled'

  const paint = () => {
    const user = store.getCurrentUser();
    const myPending = store.getPendingApprovals(user);
    const allPending = store.getAllPendingOrders();
    const handled = store.getHandledByMe(user);

    const list = subTab === 'pending' ? myPending : handled;

    container.innerHTML = `
      <div class="screen-pad screen-enter">
        <div class="tab-sub-switch">
          <button type="button" class="tab-sub-btn ${subTab === 'pending' ? 'is-active' : ''}" data-sub="pending">
            待我审批 <span class="num">(${myPending.length})</span>
          </button>
          <button type="button" class="tab-sub-btn ${subTab === 'handled' ? 'is-active' : ''}" data-sub="handled">
            我已处理 <span class="num">(${handled.length})</span>
          </button>
        </div>

        ${
          subTab === 'pending' && myPending.length === 0
            ? `
          <div class="card card-warm" style="text-align:center;padding:28px 18px;">
            <div class="empty-icon" style="background:var(--ok-bg);color:var(--ok);">${icon('check', 26)}</div>
            <div style="font-size:15px;font-weight:700;color:var(--navy-900);">当前岗位暂无待审批工单</div>
            <p style="font-size:12.5px;color:var(--ink-secondary);margin:8px 0 16px;">
              当前身份：<b>${escapeHtml(user.name)}（${escapeHtml(user.role)}）</b>。<br>
              全网点共有 <b class="num">${allPending.length}</b> 笔工单等待网点负责人或支行行长审批。
            </p>
            <button type="button" class="btn btn-primary btn-sm" id="approvalSwitchRoleBtn">
              ${icon('switchUser', 14)} 切换审批岗位体验审批流
            </button>
          </div>`
            : list.length === 0
            ? `
          <div class="empty-box">
            <div class="empty-icon">${icon('approval', 24)}</div>
            <div style="font-weight:600;color:var(--ink-primary);">暂无已处理记录</div>
          </div>`
            : `
          <div style="font-size:12px;color:var(--ink-muted);margin-bottom:10px;">
            ${
              subTab === 'pending'
                ? `共 ${list.length} 笔工单待 ${escapeHtml(user.name)} 处理，支持直接快捷通过或驳回`
                : `共 ${list.length} 笔已审批/已受理历史记录`
            }
          </div>
          ${list
            .map((o) => renderOrderCard(o, { showActions: subTab === 'pending', currentUser: user }))
            .join('')}`
        }
      </div>
    `;

    container.querySelectorAll('[data-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        subTab = b.dataset.sub;
        paint();
      });
    });

    container.querySelector('#approvalSwitchRoleBtn')?.addEventListener('click', () => {
      nav.openRoleSwitch();
    });

    container.querySelectorAll('[data-order-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-card]')) return;
        nav.go('detail', { orderId: card.dataset.orderId });
      });
    });

    container.querySelectorAll('[data-quick-approve]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.quickApprove;
        store.approveOrder(id, 'approve', '同意按规办理');
        showToast('审批已通过，工单流转至进行中');
        paint();
        nav.refreshChrome();
      });
    });

    container.querySelectorAll('[data-quick-reject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.quickReject;
        const target = store.getOrderById(id);
        openRejectDialog({
          orderTitle: target?.title || id,
          onConfirm: (reason) => {
            store.approveOrder(id, 'reject', reason);
            showToast('已驳回该工单');
            paint();
            nav.refreshChrome();
          }
        });
      });
    });
  };

  paint();
}
