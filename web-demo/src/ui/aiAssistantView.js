import { WORK_ORDER_ORDER, WORK_ORDER_TYPES } from '../data/schema.js';
import { parseOrderWithAI } from '../engine/nlp.js';
import { store } from '../engine/store.js';
import { icon } from './icons.js';
import { openVoiceDialog, showToast } from './dialogs.js';
import { escapeHtml } from './orderCard.js';

export function renderAiAssistantView(container, nav, params = {}) {
  let activeDraft = null; // 记住多轮上下文，支持语音/文字追补缺失字段
  let messages = [
    {
      role: 'ai',
      type: 'welcome',
      text: '您好！我是网点赋能 AI 工单助手。您可直接用语音或一句话告诉我需要办理的事项，我会自动识别工单类型、提取时间地点与审批人，并支持一屏直接提交。'
    }
  ];

  container.innerHTML = `
    <div class="chat-layout screen-enter">
      <div class="chat-stream" id="aiChatStream"></div>

      <div class="chat-composer">
        <div class="ai-prompt-chips" style="margin-top:0;margin-bottom:8px;">
          <button type="button" class="ai-prompt-chip" data-sample="wc">外出拜访示例</button>
          <button type="button" class="ai-prompt-chip" data-sample="mr">物料申领示例</button>
          <button type="button" class="ai-prompt-chip" data-sample="dr">设备报修示例</button>
          <button type="button" class="ai-prompt-chip" data-sample="seal">印章外带示例</button>
          <button type="button" class="ai-prompt-chip" data-sample="em">应急报告示例</button>
        </div>
        <div class="chat-composer-row">
          <button type="button" class="ai-mic-trigger" id="aiChatVoiceBtn" aria-label="按住或点击语音输入">
            ${icon('mic', 18)}
          </button>
          <input
            id="aiChatInput"
            class="chat-input-box"
            type="text"
            placeholder="说出需求，或补充细节（如：走路去，找王主任）…"
            aria-label="输入工单描述或补充细节"
          >
          <button type="button" class="ai-send-trigger" id="aiChatSendBtn" aria-label="发送消息">
            ${icon('send', 16)}
          </button>
        </div>
      </div>
    </div>
  `;

  const streamEl = container.querySelector('#aiChatStream');
  const inputEl = container.querySelector('#aiChatInput');

  const renderMessages = () => {
    streamEl.innerHTML = messages
      .map((m, idx) => {
        if (m.role === 'user') {
          return `<div class="chat-msg is-user">${escapeHtml(m.text)}</div>`;
        }
        if (m.type === 'extract') {
          const r = m.result;
          const t = r.typeInfo;
          const canOneClickSubmit = r.missing.length === 0;
          return `
            <div class="ai-extract-card" data-card-idx="${idx}">
              <div class="ai-extract-head">
                <div style="display:flex;align-items:center;gap:7px;">
                  <span style="color:${t.accent};display:inline-flex;">${icon(t.icon, 17)}</span>
                  <strong style="font-size:14px;color:var(--navy-900);">${escapeHtml(t.name)}</strong>
                </div>
                <span class="ai-conf-tag">置信度 ${r.confidence}%</span>
              </div>

              <div class="ai-field-list">
                ${r.extractedList
                  .map(
                    (f) => `
                  <div class="ai-field-row">
                    <span class="ai-field-k">${escapeHtml(f.name)}</span>
                    <span class="ai-field-v">${escapeHtml(f.value)}</span>
                    <span class="ai-field-c ${f.conf >= 85 ? 'high' : 'mid'}">${f.conf}%</span>
                  </div>`
                  )
                  .join('')}
              </div>

              ${
                r.missing.length > 0
                  ? `
                <div class="ai-missing-box">
                  还缺 <b>${r.missing.length}</b> 项必填（${r.missing.map((f) => escapeHtml(f.name)).join('、')}）：您可以直接再发一句语音补充，或点击下方去表单补齐。
                </div>`
                  : `
                <div style="font-size:11.5px;color:var(--ok);background:var(--ok-bg);padding:7px 10px;border-radius:9px;margin-bottom:10px;display:flex;align-items:center;gap:5px;">
                  ${icon('check', 14)} 所有必填项已智能补齐，可直接一键提交或进表单复核
                </div>`
              }

              <div class="btn-row">
                <button type="button" class="btn btn-outline btn-sm" data-open-form="${idx}">
                  核对完整表单
                </button>
                ${
                  canOneClickSubmit
                    ? `<button type="button" class="btn btn-primary btn-sm" data-direct-submit="${idx}">一键提交审批</button>`
                    : `<button type="button" class="btn btn-gold btn-sm" data-voice-followup="${idx}">${icon('mic', 14)} 语音补齐</button>`
                }
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:9px;font-size:11px;color:var(--ink-muted);">
                <span>引擎：${escapeHtml(r.engineLabel || '内置金融语义引擎')}</span>
                <button type="button" data-wrong-type style="color:var(--navy-700);font-size:11px;min-block-size:24px;text-decoration:underline;">不是这个工单类型？</button>
              </div>
            </div>
          `;
        }

        if (m.type === 'fallback') {
          return `
            <div class="chat-msg is-ai">
              <p style="margin-bottom:10px;">${escapeHtml(m.text)}</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                ${WORK_ORDER_ORDER.map((k) => {
                  const t = WORK_ORDER_TYPES[k];
                  return `<button type="button" class="choice-chip" data-pick-type="${k}" style="justify-content:flex-start;display:flex;align-items:center;gap:6px;padding:7px 9px;">
                    <span style="color:${t.accent};display:inline-flex;">${icon(t.icon, 14)}</span>
                    <span>${escapeHtml(t.shortName)}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
          `;
        }

        return `<div class="chat-msg is-ai">${escapeHtml(m.text)}</div>`;
      })
      .join('');

    // 绑定卡片内操作按钮
    streamEl.querySelectorAll('[data-open-form]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = messages[Number(btn.dataset.openForm)];
        if (msg?.result) {
          nav.go('form', {
            type: msg.result.type,
            prefill: msg.result.fields,
            aiFilledKeys: Object.keys(msg.result.fields),
            source: 'AI 识别预填'
          });
        }
      });
    });

    streamEl.querySelectorAll('[data-direct-submit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = messages[Number(btn.dataset.directSubmit)];
        if (!msg?.result) return;
        const order = store.createOrder(msg.result.type, msg.result.fields, 'AI 一键建单');
        showToast(`已提交 ${order.id}，等待审批`);
        nav.go('detail', { orderId: order.id });
      });
    });

    streamEl.querySelectorAll('[data-voice-followup]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openVoiceDialog({
          title: '语音补充缺失字段',
          hint: '说出缺失的时间、数量、目的地或审批人即可自动合并',
          onResult: (txt) => handleUserSubmit(txt)
        });
      });
    });

    streamEl.querySelectorAll('[data-wrong-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDraft = null;
        messages.push({
          role: 'ai',
          type: 'fallback',
          text: '已清空当前识别上下文，您可以直接选择下方 7 类标准工单，或重新描述您的事项：'
        });
        renderMessages();
      });
    });

    streamEl.querySelectorAll('[data-pick-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        nav.go('form', { type: btn.dataset.pickType });
      });
    });

    streamEl.scrollTop = streamEl.scrollHeight;
  };

  const handleUserSubmit = async (rawText) => {
    const text = (rawText || '').trim();
    if (!text) return;
    messages.push({ role: 'user', text });
    renderMessages();

    const result = await parseOrderWithAI(text, activeDraft, store.state.aiConfig);
    if (result.matched) {
      activeDraft = {
        type: result.type,
        confidence: result.confidence,
        fields: result.fields,
        confidences: result.confidences
      };
      messages.push({
        role: 'ai',
        text: result.isFollowUp
          ? `已为您将补充内容增量合并到「${result.typeInfo.name}」：`
          : `已识别为「${result.typeInfo.name}」（置信度 ${result.confidence}%），请核对以下智能提取结果：`
      });
      messages.push({ role: 'ai', type: 'extract', result });
    } else {
      messages.push({
        role: 'ai',
        type: 'fallback',
        text: '暂未匹配到具体工单类型，您可以直接选择下方 7 类工单进入极简表单，或补充关键词（如“外出拜访”“申领耗材”“设备报修”“印章外带”）：'
      });
    }
    renderMessages();
  };

  container.querySelector('#aiChatSendBtn').addEventListener('click', () => {
    const val = inputEl.value.trim();
    inputEl.value = '';
    handleUserSubmit(val);
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = inputEl.value.trim();
      inputEl.value = '';
      handleUserSubmit(val);
    }
  });

  container.querySelector('#aiChatVoiceBtn').addEventListener('click', () => {
    openVoiceDialog({
      title: activeDraft ? '语音追补工单细节' : '语音一句话建单',
      hint: activeDraft
        ? `当前正在完善「${WORK_ORDER_TYPES[activeDraft.type].shortName}」，说出补充内容即可自动合并`
        : '直接说出您的需求，自动转写并智能填表',
      onResult: (txt) => handleUserSubmit(txt)
    });
  });

  container.querySelectorAll('[data-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.sample;
      if (WORK_ORDER_TYPES[k]) {
        activeDraft = null;
        handleUserSubmit(WORK_ORDER_TYPES[k].samplePrompt);
      }
    });
  });

  renderMessages();

  if (params.initialText) {
    handleUserSubmit(params.initialText);
  }
}
