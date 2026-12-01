import { DEMO_USERS, findUserByLogin } from '../data/users.js';
import { icon } from './icons.js';
import { showToast } from './dialogs.js';
import { attachAccessibleValidation } from './validation.js';
import { escapeHtml } from './orderCard.js';

export function renderLoginView(container, { onLoginSuccess }) {
  container.innerHTML = `
    <div class="login-shell screen-enter">
      <div class="login-hero">
        <div class="login-badge">${icon('bank', 13)} 城东中心支行 · 内部协同</div>
        <h1>网点赋能工作台</h1>
        <p>语音与 AI 驱动的银行网点全流程工单与审批小程序</p>
      </div>

      <div class="login-card">
        <form id="loginForm" novalidate>
          <div class="field-group">
            <label class="field-label" for="loginAccount">员工工号 / 手机号 <span class="field-req">*</span></label>
            <input
              id="loginAccount"
              class="field-control"
              type="text"
              required
              autocomplete="username"
              value="YH01028"
              placeholder="输入工号(如 YH01028)或手机号"
              data-error="loginAccountErr"
            >
            <div id="loginAccountErr" class="field-error-msg">
              ${icon('alertCircle', 13)} 请输入员工工号或手机号
            </div>
          </div>

          <div class="field-group">
            <label class="field-label" for="loginPassword">登录密码 <span class="field-req">*</span></label>
            <input
              id="loginPassword"
              class="field-control"
              type="password"
              required
              autocomplete="current-password"
              value="123456"
              placeholder="演示统一密码：123456"
              data-error="loginPasswordErr"
            >
            <div id="loginPasswordErr" class="field-error-msg">
              ${icon('alertCircle', 13)} 请输入登录密码（演示密码 123456）
            </div>
          </div>

          <button type="submit" class="btn btn-primary btn-block">
            安全登录工作台
          </button>
        </form>

        <button type="button" class="btn wx-login-btn btn-block" id="wxQuickLoginBtn">
          ${icon('wechat', 18)} 微信企业身份一键登录（演示）
        </button>

        <div class="login-divider">或直接选择网点岗位体验业务闭环</div>

        <div class="demo-role-list">
          ${DEMO_USERS.map(
            (u) => `
            <button type="button" class="demo-role-card" data-quick-uid="${escapeHtml(u.id)}">
              <div class="demo-role-top">
                <div class="avatar-circle">${escapeHtml(u.avatarText)}</div>
                <div>
                  <div class="demo-role-name">${escapeHtml(u.name)}</div>
                  <div class="demo-role-post">${escapeHtml(u.role)}</div>
                </div>
              </div>
              <span class="demo-role-tag">${escapeHtml(u.roleTag)}</span>
            </button>
          `
          ).join('')}
        </div>
      </div>

      <p style="text-align:center;font-size:11.5px;color:var(--ink-muted);margin-top:18px;">
        纯前端本地安全演示模式 · 数据保存在本机浏览器，无需部署后端
      </p>
    </div>
  `;

  const form = container.querySelector('#loginForm');
  attachAccessibleValidation(form);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const acc = container.querySelector('#loginAccount').value;
    const pwd = container.querySelector('#loginPassword').value;
    const result = findUserByLogin(acc, pwd);
    if (!result.ok) {
      showToast(result.message);
      return;
    }
    showToast(`欢迎回来，${result.user.name}（${result.user.role}）`);
    onLoginSuccess(result.user.id);
  });

  container.querySelector('#wxQuickLoginBtn').addEventListener('click', () => {
    showToast('已通过微信身份授权登录：李明（客户经理）');
    onLoginSuccess('u_liming');
  });

  container.querySelectorAll('[data-quick-uid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.quickUid;
      const u = DEMO_USERS.find((item) => item.id === uid);
      showToast(`已切换至 ${u.name} · ${u.role}`);
      onLoginSuccess(uid);
    });
  });
}
