import { icon } from './icons.js';
import { WORK_ORDER_ORDER, WORK_ORDER_TYPES } from '../data/schema.js';
import { DEMO_USERS } from '../data/users.js';
import { VOICE_DEMO_SCCRIPTS, createVoiceSession, isWebSpeechSupported } from '../engine/speech.js';

/**
 * 原生 <dialog> Top-Layer 管理（严格遵循 Modern Web Guidance:
 * light-dismiss-a-dialog & animate-to-from-top-layer）
 */

let supportsDisplayTransitionCache;

function canTransitionDisplay() {
  if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
}

export async function closeDialogGracefully(dialog) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400))
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function createManagedDialog({ title, bodyHtml, centered = false, onCleanup }) {
  const dialog = document.createElement('dialog');
  dialog.className = `wx-dialog${centered ? ' is-center' : ''}`;
  dialog.setAttribute('closedby', 'any');
  const titleId = `dlg-title-${Math.random().toString(36).slice(2, 8)}`;
  dialog.setAttribute('aria-labelledby', titleId);

  dialog.innerHTML = `
    <div class="dialog-sheet">
      <div class="dialog-head">
        <h3 class="dialog-title" id="${titleId}">${title}</h3>
        <button type="button" class="dialog-close-btn" data-close aria-label="关闭弹窗">
          ${icon('close', 16)}
        </button>
      </div>
      <div class="dialog-body">${bodyHtml}</div>
    </div>
  `;

  document.body.appendChild(dialog);

  const dismiss = () => closeDialogGracefully(dialog);

  dialog.querySelector('[data-close]').addEventListener('click', dismiss);

  // 路由 Esc/cancel 通过退出动画辅助函数
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    dismiss();
  });

  // Safari 等不支持 closedby="any" 的浏览器点击遮罩坐标兜底
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dismiss();
    });
  }

  dialog.addEventListener('close', () => {
    onCleanup?.();
    dialog.remove();
  });

  dialog.showModal();
  return { dialog, dismiss };
}

/** 优雅轻提示（挂载于小程序容器内顶部居中，避免桌面端偏移） */
export function showToast(text, duration = 2200) {
  const host = document.getElementById('miniappFrame') || document.body;
  document.querySelectorAll('.toast-banner').forEach((n) => n.remove());
  const el = document.createElement('div');
  el.className = 'toast-banner';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.textContent = text;
  host.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 0.25s ease';
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 260);
  }, duration);
}

/** 语音聆听抽屉（真实 Web Speech API + 情景模拟一键体验） */
export function openVoiceDialog({ title = '智能语音录入', hint = '直接说出工单事由、时间、地点或审批人', onResult }) {
  const supported = isWebSpeechSupported();
  let session = null;
  let isListening = false;
  let currentTranscript = '';
  let simTimer = null;

  const { dialog, dismiss } = createManagedDialog({
    title,
    bodyHtml: `
      <div class="voice-stage">
        <button type="button" class="voice-orb" id="voiceOrbBtn" aria-label="开始或停止语音识别">
          ${icon('mic', 30)}
        </button>
        <div id="voiceStateText" style="font-size:13px;font-weight:600;color:var(--navy-900);">
          ${supported ? '点击麦克风开始语音录入' : '当前浏览器限制麦克风，可点下方银行高频语音一键体验'}
        </div>
        <div style="font-size:11.5px;color:var(--ink-muted);margin-top:3px;">${hint}</div>
        <div class="voice-transcript" id="voiceTranscript">等待语音输入…</div>
        <div class="btn-row">
          <button type="button" class="btn btn-outline btn-sm" id="voiceToggleBtn">
            ${icon('mic', 15)} ${supported ? '开始说话' : '模拟听写'}
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="voiceConfirmBtn" disabled>
            ${icon('sparkle', 15)} 识别并填入
          </button>
        </div>

        <div style="margin-top:16px;text-align:left;font-size:11.5px;font-weight:600;color:var(--ink-muted);">
          银行网点语音情景速测（点选模拟实时语音听写）：
        </div>
        <div class="voice-demo-list">
          ${VOICE_DEMO_SCCRIPTS.map(
            (s, i) => `
            <button type="button" class="voice-demo-item" data-script-idx="${i}">
              <span class="voice-demo-tag">${s.tag}</span>
              <span>${s.text}</span>
            </button>`
          ).join('')}
        </div>
      </div>
    `,
    onCleanup: () => {
      session?.stop();
      if (simTimer) clearInterval(simTimer);
    }
  });

  const orbBtn = dialog.querySelector('#voiceOrbBtn');
  const stateText = dialog.querySelector('#voiceStateText');
  const transcriptEl = dialog.querySelector('#voiceTranscript');
  const toggleBtn = dialog.querySelector('#voiceToggleBtn');
  const confirmBtn = dialog.querySelector('#voiceConfirmBtn');

  const setText = (txt) => {
    currentTranscript = txt;
    transcriptEl.textContent = txt || '等待语音输入…';
    confirmBtn.disabled = !txt.trim();
  };

  const stopListening = () => {
    isListening = false;
    session?.stop();
    orbBtn.classList.remove('is-listening');
    toggleBtn.innerHTML = `${icon('mic', 15)} 重新说话`;
  };

  const runSimulatedVoice = (scriptText) => {
    stopListening();
    if (simTimer) clearInterval(simTimer);
    orbBtn.classList.add('is-listening');
    stateText.textContent = '正在实时转写语音…';
    let idx = 0;
    setText('');
    simTimer = setInterval(() => {
      idx += 3;
      setText(scriptText.slice(0, idx));
      if (idx >= scriptText.length) {
        clearInterval(simTimer);
        simTimer = null;
        orbBtn.classList.remove('is-listening');
        stateText.textContent = '语音转写完成，点击下方确认';
      }
    }, 55);
  };

  const startRealVoice = () => {
    if (!supported) {
      const sample = VOICE_DEMO_SCCRIPTS[Math.floor(Math.random() * VOICE_DEMO_SCCRIPTS.length)];
      runSimulatedVoice(sample.text);
      return;
    }
    session = createVoiceSession({
      onInterim: (txt) => setText(txt),
      onFinal: (txt) => {
        setText(txt);
        stateText.textContent = '语音识别完成，可确认填入';
      },
      onError: () => {
        stopListening();
        stateText.textContent = '未检测到麦克风权限，可直接点下方语音情景体验';
      },
      onEnd: () => {
        stopListening();
      }
    });
    isListening = true;
    orbBtn.classList.add('is-listening');
    stateText.textContent = '正在聆听，请清晰说出您的需求…';
    toggleBtn.innerHTML = `${icon('close', 15)} 停止聆听`;
    session.start();
  };

  const toggle = () => {
    if (isListening) stopListening();
    else startRealVoice();
  };

  orbBtn.addEventListener('click', toggle);
  toggleBtn.addEventListener('click', toggle);

  dialog.querySelectorAll('[data-script-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = VOICE_DEMO_SCCRIPTS[Number(btn.dataset.scriptIdx)];
      if (s) runSimulatedVoice(s.text);
    });
  });

  confirmBtn.addEventListener('click', () => {
    if (!currentTranscript.trim()) return;
    const finalTxt = currentTranscript.trim();
    dismiss();
    onResult?.(finalTxt);
  });
}

/** 底部建单方式选择抽屉 */
export function openCreateEntrySheet({ onVoice, onAI, onFormType }) {
  const { dialog, dismiss } = createManagedDialog({
    title: '发起网点工单',
    bodyHtml: `
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:14px;">
        <button type="button" class="card card-warm" data-action="voice" style="margin:0;text-align:left;display:flex;align-items:center;gap:12px;">
          <div class="biz-icon-box" style="background:var(--navy-900);color:var(--gold-300);">${icon('mic', 20)}</div>
          <div style="flex:1;">
            <div style="font-size:14.5px;font-weight:700;color:var(--navy-900);">语音一句话建单 <span class="ai-spark-badge" style="margin-left:4px;">极简推荐</span></div>
            <div style="font-size:12px;color:var(--ink-secondary);margin-top:2px;">说出时间、事由与对象，AI 自动分类并预填全表</div>
          </div>
          ${icon('chevronRight', 16)}
        </button>

        <button type="button" class="card" data-action="ai" style="margin:0;text-align:left;display:flex;align-items:center;gap:12px;">
          <div class="biz-icon-box" style="background:var(--gold-100);color:var(--gold-700);">${icon('sparkle', 20)}</div>
          <div style="flex:1;">
            <div style="font-size:14.5px;font-weight:600;color:var(--ink-primary);">AI 助手对话创建</div>
            <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">多轮语音/文字交互，实时核对置信度与缺失项</div>
          </div>
          ${icon('chevronRight', 16)}
        </button>
      </div>

      <div style="font-size:12px;font-weight:600;color:var(--ink-muted);margin-bottom:10px;">或直接选择 7 类标准工单填写：</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${WORK_ORDER_ORDER.map((k) => {
          const t = WORK_ORDER_TYPES[k];
          return `
            <button type="button" class="choice-chip" data-type="${k}" style="display:flex;align-items:center;gap:8px;justify-content:flex-start;padding:9px 10px;">
              <span style="color:${t.accent};display:inline-flex;">${icon(t.icon, 16)}</span>
              <span>${t.shortName}</span>
            </button>
          `;
        }).join('')}
      </div>
    `
  });

  dialog.querySelector('[data-action="voice"]').addEventListener('click', () => {
    dismiss();
    onVoice?.();
  });
  dialog.querySelector('[data-action="ai"]').addEventListener('click', () => {
    dismiss();
    onAI?.();
  });
  dialog.querySelectorAll('[data-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.type;
      dismiss();
      onFormType?.(t);
    });
  });
}

/** 角色切换抽屉（演示审批闭环利器） */
export function openRoleSwitchSheet({ currentUserId, onSelect, onReset, onLogout }) {
  const { dialog, dismiss } = createManagedDialog({
    title: '切换银行演示身份',
    bodyHtml: `
      <p style="font-size:12.5px;color:var(--ink-secondary);margin-bottom:12px;">
        无需后端部署，切换岗位即可完整体验“一线提交 → 主任/行长审批 → 办结归档”业务闭环。
      </p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
        ${DEMO_USERS.map((u) => {
          const active = u.id === currentUserId;
          return `
            <button type="button" data-uid="${u.id}" class="card${active ? ' card-warm' : ''}" style="margin:0;padding:12px;text-align:left;display:flex;align-items:center;gap:12px;">
              <div class="avatar-circle">${u.avatarText}</div>
              <div style="flex:1;">
                <div style="font-size:14px;font-weight:600;color:var(--ink-primary);display:flex;align-items:center;gap:6px;">
                  ${u.name}
                  <span style="font-size:11px;font-weight:500;color:var(--gold-700);background:var(--gold-100);padding:1px 6px;border-radius:6px;">${u.role}</span>
                </div>
                <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">${u.description}</div>
              </div>
              ${active ? `<span style="color:var(--ok);">${icon('check', 18)}</span>` : ''}
            </button>
          `;
        }).join('')}
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-outline btn-sm" data-reset>${icon('refresh', 14)} 重置演示数据</button>
        <button type="button" class="btn btn-danger-outline btn-sm" data-logout>${icon('logout', 14)} 退出登录</button>
      </div>
    `
  });

  dialog.querySelectorAll('[data-uid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.uid;
      dismiss();
      onSelect?.(uid);
    });
  });

  dialog.querySelector('[data-reset]').addEventListener('click', () => {
    dismiss();
    onReset?.();
  });

  dialog.querySelector('[data-logout]').addEventListener('click', () => {
    dismiss();
    onLogout?.();
  });
}

/** 驳回意见输入弹窗 */
export function openRejectDialog({ orderTitle, onConfirm }) {
  const quickReasons = ['请补充详细事由与附件说明', '金额或数量请核实后重提', '审批层级不符，请转交行长审批', '时间安排冲突，建议调整日期'];
  const { dialog, dismiss } = createManagedDialog({
    title: '填写驳回意见',
    centered: true,
    bodyHtml: `
      <div style="font-size:12.5px;color:var(--ink-secondary);margin-bottom:10px;">工单：${orderTitle}</div>
      <div class="quick-preset-row">
        ${quickReasons.map((r) => `<button type="button" class="preset-pill" data-reason="${r}">${r}</button>`).join('')}
      </div>
      <textarea class="field-textarea" id="rejectReasonInput" placeholder="请输入驳回原因，便于发起人修改后重提…"></textarea>
      <div class="btn-row" style="margin-top:14px;">
        <button type="button" class="btn btn-ghost btn-sm" data-cancel>取消</button>
        <button type="button" class="btn btn-danger btn-sm" data-submit>确认驳回</button>
      </div>
    `
  });

  const input = dialog.querySelector('#rejectReasonInput');
  dialog.querySelectorAll('[data-reason]').forEach((b) => {
    b.addEventListener('click', () => {
      input.value = b.dataset.reason;
      input.focus();
    });
  });
  dialog.querySelector('[data-cancel]').addEventListener('click', dismiss);
  dialog.querySelector('[data-submit]').addEventListener('click', () => {
    const val = input.value.trim();
    dismiss();
    onConfirm?.(val);
  });
}

/** 二次确认弹窗（替代原生 confirm） */
export function openConfirmDialog({ title, message, confirmLabel = '确认', danger = false, onConfirm }) {
  const { dialog, dismiss } = createManagedDialog({
    title,
    centered: true,
    bodyHtml: `
      <p style="font-size:13.5px;color:var(--ink-secondary);margin-bottom:18px;line-height:1.6;">${message}</p>
      <div class="btn-row">
        <button type="button" class="btn btn-ghost btn-sm" data-cancel>取消</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm" data-ok>${confirmLabel}</button>
      </div>
    `
  });

  dialog.querySelector('[data-cancel]').addEventListener('click', dismiss);
  dialog.querySelector('[data-ok]').addEventListener('click', () => {
    dismiss();
    onConfirm?.();
  });
}

/** AI 解析引擎设置弹窗（本地零成本模式 / 可选云端直连） */
export function openAiConfigDialog({ aiConfig, onSave }) {
  const { dialog, dismiss } = createManagedDialog({
    title: 'AI 识别引擎配置',
    bodyHtml: `
      <p style="font-size:12.5px;color:var(--ink-secondary);margin-bottom:14px;">
        默认启用<b>内置金融语义引擎</b>（纯前端 0 成本、离线秒响应）。若您有 OpenAI 兼容接口密钥，也可按需开启云端增强。
      </p>
      <div class="field-group">
        <label class="field-label">运行模式</label>
        <div class="chip-group" id="aiModeChips">
          <button type="button" class="choice-chip ${aiConfig.mode !== 'remote' ? 'is-selected' : ''}" data-mode="local">内置金融引擎（推荐/免费）</button>
          <button type="button" class="choice-chip ${aiConfig.mode === 'remote' ? 'is-selected' : ''}" data-mode="remote">云端大模型 API 增强</button>
        </div>
      </div>
      <div id="remoteFields" style="${aiConfig.mode === 'remote' ? '' : 'display:none;'}">
        <div class="field-group">
          <label class="field-label" for="aiEndpoint">Chat Completions 接口地址</label>
          <input id="aiEndpoint" class="field-control" type="url" value="${aiConfig.endpoint || ''}" placeholder="https://api.openai.com/v1/chat/completions">
        </div>
        <div class="field-group">
          <label class="field-label" for="aiKey">API Key（仅保存在当前浏览器本地）</label>
          <input id="aiKey" class="field-control" type="password" value="${aiConfig.apiKey || ''}" placeholder="sk-...">
        </div>
        <div class="field-group">
          <label class="field-label" for="aiModel">模型名称</label>
          <input id="aiModel" class="field-control" type="text" value="${aiConfig.model || 'gpt-4o-mini'}" placeholder="gpt-4o-mini">
        </div>
      </div>
      <div class="btn-row" style="margin-top:14px;">
        <button type="button" class="btn btn-ghost btn-sm" data-cancel>取消</button>
        <button type="button" class="btn btn-primary btn-sm" data-save>保存设置</button>
      </div>
    `
  });

  let selectedMode = aiConfig.mode || 'local';
  const remoteWrap = dialog.querySelector('#remoteFields');

  dialog.querySelectorAll('#aiModeChips [data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMode = btn.dataset.mode;
      dialog.querySelectorAll('#aiModeChips [data-mode]').forEach((b) =>
        b.classList.toggle('is-selected', b === btn)
      );
      remoteWrap.style.display = selectedMode === 'remote' ? '' : 'none';
    });
  });

  dialog.querySelector('[data-cancel]').addEventListener('click', dismiss);
  dialog.querySelector('[data-save]').addEventListener('click', () => {
    onSave?.({
      mode: selectedMode,
      endpoint: dialog.querySelector('#aiEndpoint').value.trim(),
      apiKey: dialog.querySelector('#aiKey').value.trim(),
      model: dialog.querySelector('#aiModel').value.trim() || 'gpt-4o-mini'
    });
    dismiss();
  });
}
