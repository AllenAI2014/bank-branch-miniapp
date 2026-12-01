import './styles/tokens.css';
import './styles/shell.css';
import './styles/components.css';

import QRCode from 'qrcode';
import { DEMO_USERS } from './data/users.js';
import { WORK_ORDER_TYPES } from './data/schema.js';
import { store } from './engine/store.js';
import { icon } from './ui/icons.js';
import { openCreateEntrySheet, openRoleSwitchSheet, openVoiceDialog, showToast } from './ui/dialogs.js';
import { renderLoginView } from './ui/loginView.js';
import { renderHomeView } from './ui/homeView.js';
import { renderAiAssistantView } from './ui/aiAssistantView.js';
import { renderFormView } from './ui/formView.js';
import { renderOrdersView } from './ui/ordersView.js';
import { renderDetailView } from './ui/detailView.js';
import { renderApprovalView } from './ui/approvalView.js';
import { renderStatsView } from './ui/statsView.js';
import { renderProfileView } from './ui/profileView.js';

const ROOT_TABS = new Set(['home', 'orders', 'approval', 'profile']);

const appState = {
  route: store.getCurrentUser() ? 'home' : 'login',
  params: {},
  history: [],
  fullscreen: false
};

function getHeaderMeta(route, params) {
  if (route === 'login') return { title: '网点赋能', dark: true, back: false, showTabbar: false };
  if (route === 'home') return { title: '网点赋能', dark: true, back: false, showTabbar: true };
  if (route === 'orders') return { title: '工单中心', dark: false, back: false, showTabbar: true };
  if (route === 'approval') return { title: '审批中心', dark: false, back: false, showTabbar: true };
  if (route === 'profile') return { title: '我的', dark: false, back: false, showTabbar: true };
  if (route === 'ai-chat') return { title: 'AI 智能建单', dark: true, back: true, showTabbar: false };
  if (route === 'form') {
    const info = WORK_ORDER_TYPES[params?.type];
    return { title: info ? info.shortName : '发起工单', dark: false, back: true, showTabbar: false };
  }
  if (route === 'detail') return { title: '工单详情', dark: false, back: true, showTabbar: false };
  if (route === 'stats') return { title: '数据统计', dark: false, back: true, showTabbar: false };
  return { title: '网点赋能', dark: true, back: false, showTabbar: true };
}

function mountShell() {
  const root = document.getElementById('root');
  root.innerHTML = `
    <div class="app-stage" id="appStage">
      <!-- 桌面端尊享展示台侧栏（移动端自动隐藏，保持 100% 原生全屏体验） -->
      <aside class="desktop-showcase" aria-label="演示控制台">
        <div class="showcase-brand">
          <div class="showcase-emblem">${icon('bank', 24)}</div>
          <div>
            <h1 class="showcase-title">网点赋能小程序</h1>
            <div class="showcase-sub">经典私行蓝金风 · 纯前端零后端闭环演示</div>
          </div>
        </div>

        <p class="showcase-desc">
          完整重构银行网点 7 大核心工单（员工外出、物料申领、行内协助、设备报修、印章证照、客户投诉、应急报告）。支持 <b>语音一句话建单</b>、<b>AI 字段智能提取</b> 与 <b>多岗位审批闭环</b>。
        </p>

        <div class="showcase-card">
          <div class="showcase-card-title">
            <span>一键切换银行岗位（体验真实审批闭环）</span>
          </div>
          <div class="showcase-role-grid" id="desktopRoleGrid"></div>
        </div>

        <div class="showcase-card">
          <div class="showcase-card-title">
            <span>手机微信 / 浏览器扫码直达体验</span>
          </div>
          <div class="showcase-qr-row">
            <div class="showcase-qr-box" id="desktopQrBox" aria-label="当前页面二维码"></div>
            <div class="showcase-qr-copy">
              <strong>手机扫码即看全屏效果</strong>
              手机打开后自动全屏呈现高仿真小程序界面，支持在微信聊天内直接转发体验，无需安装与服务器。
            </div>
          </div>
        </div>

        <div class="showcase-toolbar">
          <button type="button" class="showcase-tool-btn" id="desktopResetBtn">
            ${icon('refresh', 14)} 重置演示数据
          </button>
          <button type="button" class="showcase-tool-btn" id="desktopFullscreenBtn">
            ${icon('expand', 14)} 展开宽屏视图
          </button>
        </div>
      </aside>

      <!-- 高仿真微信小程序主容器 -->
      <main class="miniapp-frame" id="miniappFrame">
        <header class="wx-header" id="wxHeader">
          <div class="wx-statusbar">
            <span class="num" id="wxClock">09:41</span>
            <span>5G · 100%</span>
          </div>
          <div class="wx-navbar">
            <div class="wx-nav-left">
              <button type="button" class="wx-back-btn" id="wxBackBtn" aria-label="返回上一页" style="display:none;">
                ${icon('back', 20)}
              </button>
            </div>
            <div class="wx-nav-title" id="wxNavTitle">网点赋能</div>
            <div class="wx-nav-right">
              <div class="wx-capsule" role="group" aria-label="小程序演示控制">
                <button type="button" class="wx-capsule-btn" id="wxMoreBtn" aria-label="更多演示设置与岗位切换" title="切换角色与演示设置">
                  ${icon('moreDots', 17)}
                </button>
                <span class="wx-capsule-divider" aria-hidden="true"></span>
                <button type="button" class="wx-capsule-btn" id="wxHomeDotBtn" aria-label="返回首页" title="返回工作台首页">
                  ${icon('wxTarget', 15)}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div class="wx-body" id="wxBody"></div>

        <nav class="wx-tabbar" id="wxTabbar" aria-label="主导航">
          <button type="button" class="wx-tab-item" data-tab="home">
            <span class="wx-tab-icon">${icon('home', 21)}</span>
            <span>工作台</span>
          </button>
          <button type="button" class="wx-tab-item" data-tab="orders">
            <span class="wx-tab-icon">${icon('orders', 21)}</span>
            <span>工单</span>
          </button>
          <div class="wx-tab-center-wrap">
            <button type="button" class="wx-tab-center-btn" id="wxCenterCreateBtn" aria-label="语音或AI发起工单">
              ${icon('mic', 22)}
            </button>
            <span class="wx-tab-center-label">AI建单</span>
          </div>
          <button type="button" class="wx-tab-item" data-tab="approval">
            <span class="wx-tab-icon">${icon('approval', 21)}</span>
            <span>审批</span>
            <span class="wx-tab-badge num" id="wxApprovalBadge" style="display:none;">0</span>
          </button>
          <button type="button" class="wx-tab-item" data-tab="profile">
            <span class="wx-tab-icon">${icon('user', 21)}</span>
            <span>我的</span>
          </button>
        </nav>
      </main>
    </div>
  `;

  // 生成当前 URL 的真二维码
  const qrBox = document.getElementById('desktopQrBox');
  QRCode.toString(window.location.href, {
    type: 'svg',
    margin: 1,
    color: { dark: '#0D1F3C', light: '#FFFFFF' }
  })
    .then((svg) => {
      qrBox.innerHTML = svg;
    })
    .catch(() => {
      qrBox.textContent = '扫码预览';
    });

  // 时钟同步
  const updateClock = () => {
    const el = document.getElementById('wxClock');
    if (!el) return;
    const now = new Date();
    el.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };
  updateClock();
  setInterval(updateClock, 30000);

  bindShellEvents();
}

const nav = {
  go(route, params = {}, { replace = false } = {}) {
    if (route !== 'login' && !store.getCurrentUser()) {
      appState.route = 'login';
      appState.params = {};
      appState.history = [];
      renderCurrentRoute();
      return;
    }

    if (ROOT_TABS.has(route) || route === 'login') {
      appState.history = [];
    } else if (!replace && appState.route !== route) {
      appState.history.push({ route: appState.route, params: appState.params });
    }

    appState.route = route;
    appState.params = params;
    renderCurrentRoute();
  },

  back() {
    const prev = appState.history.pop();
    if (prev) {
      appState.route = prev.route;
      appState.params = prev.params;
    } else {
      appState.route = store.getCurrentUser() ? 'home' : 'login';
      appState.params = {};
    }
    renderCurrentRoute();
  },

  openRoleSwitch() {
    const u = store.getCurrentUser();
    openRoleSwitchSheet({
      currentUserId: u?.id,
      onSelect: (uid) => {
        store.switchUser(uid);
        const picked = DEMO_USERS.find((x) => x.id === uid);
        showToast(`已切换身份：${picked.name}（${picked.role}）`);
        if (appState.route === 'login') {
          nav.go('home');
        } else {
          renderCurrentRoute();
        }
      },
      onReset: () => {
        store.resetDemoData();
        showToast('演示数据已重置');
        renderCurrentRoute();
      },
      onLogout: () => {
        store.logout();
        showToast('已退出登录');
        nav.go('login');
      }
    });
  },

  refreshChrome() {
    syncChrome();
  }
};

function syncChrome() {
  const user = store.getCurrentUser();
  const meta = getHeaderMeta(appState.route, appState.params);

  const header = document.getElementById('wxHeader');
  header.classList.toggle('is-light', !meta.dark);
  document.getElementById('wxNavTitle').textContent = meta.title;
  document.getElementById('wxBackBtn').style.display = meta.back ? 'inline-flex' : 'none';

  const tabbar = document.getElementById('wxTabbar');
  tabbar.style.display = meta.showTabbar ? 'grid' : 'none';

  tabbar.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === appState.route);
  });

  const badge = document.getElementById('wxApprovalBadge');
  const pendingCnt = user ? store.getPendingApprovals(user).length : 0;
  badge.style.display = pendingCnt > 0 ? 'inline-block' : 'none';
  badge.textContent = pendingCnt > 99 ? '99+' : String(pendingCnt);

  // 同步桌面展板角色高亮与待办数量
  const desktopGrid = document.getElementById('desktopRoleGrid');
  if (desktopGrid) {
    desktopGrid.innerHTML = DEMO_USERS.map((u) => {
      const cnt = store.getPendingApprovals(u).length;
      const active = user?.id === u.id;
      return `
        <button type="button" class="showcase-role-btn ${active ? 'is-active' : ''}" data-desktop-uid="${u.id}">
          <div class="showcase-role-name">
            <span>${u.name} · ${u.role}</span>
            ${cnt > 0 ? `<span class="showcase-role-badge num">待审${cnt}</span>` : ''}
          </div>
          <div class="showcase-role-meta">${u.roleTag}</div>
        </button>`;
    }).join('');

    desktopGrid.querySelectorAll('[data-desktop-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.desktopUid;
        store.switchUser(uid);
        const picked = DEMO_USERS.find((x) => x.id === uid);
        showToast(`已切换至 ${picked.name}（${picked.role}）`);
        if (appState.route === 'login') nav.go('home');
        else renderCurrentRoute();
      });
    });
  }
}

function renderCurrentRoute() {
  const body = document.getElementById('wxBody');
  syncChrome();
  body.scrollTop = 0;

  switch (appState.route) {
    case 'login':
      renderLoginView(body, {
        onLoginSuccess: (uid) => {
          store.login(uid);
          nav.go('home');
        }
      });
      break;
    case 'home':
      renderHomeView(body, nav);
      break;
    case 'ai-chat':
      renderAiAssistantView(body, nav, appState.params);
      break;
    case 'form':
      renderFormView(body, nav, appState.params);
      break;
    case 'orders':
      renderOrdersView(body, nav, appState.params);
      break;
    case 'detail':
      renderDetailView(body, nav, appState.params);
      break;
    case 'approval':
      renderApprovalView(body, nav);
      break;
    case 'stats':
      renderStatsView(body);
      break;
    case 'profile':
      renderProfileView(body, nav);
      break;
    default:
      renderHomeView(body, nav);
  }
}

function bindShellEvents() {
  document.getElementById('wxBackBtn').addEventListener('click', () => nav.back());

  document.getElementById('wxMoreBtn').addEventListener('click', () => {
    if (!store.getCurrentUser()) {
      showToast('请先选择下方银行岗位或输入工号登录');
      return;
    }
    nav.openRoleSwitch();
  });

  document.getElementById('wxHomeDotBtn').addEventListener('click', () => {
    if (!store.getCurrentUser()) return;
    nav.go('home');
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => nav.go(btn.dataset.tab));
  });

  document.getElementById('wxCenterCreateBtn').addEventListener('click', () => {
    openCreateEntrySheet({
      onVoice: () => {
        openVoiceDialog({
          title: '语音一句话建单',
          hint: '说出工单事由、时间、地点或审批人，AI 自动提取并预填',
          onResult: (txt) => nav.go('ai-chat', { initialText: txt })
        });
      },
      onAI: () => nav.go('ai-chat'),
      onFormType: (type) => nav.go('form', { type })
    });
  });

  document.getElementById('desktopResetBtn').addEventListener('click', () => {
    store.resetDemoData();
    showToast('已重置为初始银行网点演示数据');
    renderCurrentRoute();
  });

  document.getElementById('desktopFullscreenBtn').addEventListener('click', () => {
    appState.fullscreen = !appState.fullscreen;
    const stage = document.getElementById('appStage');
    stage.classList.toggle('is-fullscreen', appState.fullscreen);
    showToast(appState.fullscreen ? '已切换至全屏预览，刷新可恢复桌面展台' : '已恢复桌面展台模式');
  });
}

mountShell();
renderCurrentRoute();
