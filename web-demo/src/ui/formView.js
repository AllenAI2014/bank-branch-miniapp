import { FORM_FIELDS, WORK_ORDER_TYPES } from '../data/schema.js';
import { formatOffsetDate } from '../data/seed.js';
import { parseNaturalLanguageOrder } from '../engine/nlp.js';
import { store } from '../engine/store.js';
import { icon } from './icons.js';
import { openVoiceDialog, showToast } from './dialogs.js';
import { attachAccessibleValidation } from './validation.js';
import { escapeHtml } from './orderCard.js';

export function renderFormView(container, nav, params = {}) {
  const type = params.type && WORK_ORDER_TYPES[params.type] ? params.type : 'wc';
  const typeInfo = WORK_ORDER_TYPES[type];
  const fieldsDef = FORM_FIELDS[type] || [];

  const savedDraft = store.getDraft(type);
  const values = {
    ...(params.fromDraft && savedDraft ? savedDraft.fields : {}),
    ...(params.prefill || {})
  };
  const aiFilledSet = new Set(params.aiFilledKeys || []);
  const sourceLabel = params.source || '极简表单录入';

  const renderFieldHtml = (f) => {
    const val = values[f.key] ?? '';
    const isAi = aiFilledSet.has(f.key);
    const errId = `err-${f.key}`;
    const reqMark = f.required ? '<span class="field-req">*</span>' : '';
    const aiTag = isAi ? '<span class="field-ai-badge">AI 已预填</span>' : '';
    const voiceBtn = f.voice
      ? `<button type="button" class="field-mic-btn" data-field-voice="${f.key}" aria-label="语音输入${escapeHtml(f.name)}">${icon('mic', 12)} 语音听写</button>`
      : '';

    let controlHtml = '';

    if (f.type === 'select' && f.widget === 'chips') {
      controlHtml = `
        <div class="chip-group" data-chip-key="${f.key}" role="radiogroup" aria-label="${escapeHtml(f.name)}">
          ${(f.options || [])
            .map(
              (opt) => `
            <button
              type="button"
              class="choice-chip ${val === opt ? 'is-selected' : ''}"
              data-chip-val="${escapeHtml(opt)}"
              role="radio"
              aria-checked="${val === opt ? 'true' : 'false'}"
            >${escapeHtml(opt)}</button>`
            )
            .join('')}
        </div>
        <input
          type="hidden"
          name="${f.key}"
          value="${escapeHtml(val)}"
          data-required-chip="${f.required ? '1' : '0'}"
        >
        <div id="${errId}" class="field-error-msg">
          ${icon('alertCircle', 13)} 请选择${escapeHtml(f.name)}
        </div>
      `;
    } else if (f.type === 'date') {
      controlHtml = `
        <div class="quick-preset-row">
          <button type="button" class="preset-pill" data-set-field="${f.key}" data-set-val="${formatOffsetDate(0)}">今天</button>
          <button type="button" class="preset-pill" data-set-field="${f.key}" data-set-val="${formatOffsetDate(1)}">明天</button>
          <button type="button" class="preset-pill" data-set-field="${f.key}" data-set-val="${formatOffsetDate(2)}">后天</button>
        </div>
        <input
          id="fld-${f.key}"
          name="${f.key}"
          type="date"
          class="field-control"
          value="${escapeHtml(val)}"
          ${f.required ? 'required' : ''}
          data-error="${errId}"
        >
        <div id="${errId}" class="field-error-msg">${icon('alertCircle', 13)} 请选择${escapeHtml(f.name)}</div>
      `;
    } else if (f.type === 'time') {
      const presets = f.key === 'time_to' ? ['11:30', '16:30', '17:30', '18:00'] : ['09:00', '10:00', '14:00', '15:00'];
      controlHtml = `
        <div class="quick-preset-row">
          ${presets.map((t) => `<button type="button" class="preset-pill" data-set-field="${f.key}" data-set-val="${t}">${t}</button>`).join('')}
        </div>
        <input
          id="fld-${f.key}"
          name="${f.key}"
          type="time"
          class="field-control"
          value="${escapeHtml(val)}"
          ${f.required ? 'required' : ''}
          data-error="${errId}"
        >
        <div id="${errId}" class="field-error-msg">${icon('alertCircle', 13)} 请填写${escapeHtml(f.name)}</div>
      `;
    } else if (f.type === 'datetime-local') {
      const nowLocal = `${formatOffsetDate(0)}T${new Date().toTimeString().slice(0, 5)}`;
      controlHtml = `
        <div class="quick-preset-row">
          <button type="button" class="preset-pill" data-set-field="${f.key}" data-set-val="${nowLocal}">刚刚发生（当前时间）</button>
        </div>
        <input
          id="fld-${f.key}"
          name="${f.key}"
          type="datetime-local"
          class="field-control"
          value="${escapeHtml(val)}"
          ${f.required ? 'required' : ''}
          data-error="${errId}"
        >
        <div id="${errId}" class="field-error-msg">${icon('alertCircle', 13)} 请选择${escapeHtml(f.name)}</div>
      `;
    } else if (f.type === 'textarea') {
      controlHtml = `
        <textarea
          id="fld-${f.key}"
          name="${f.key}"
          class="field-textarea"
          placeholder="${escapeHtml(f.placeholder || '')}"
          ${f.required ? 'required' : ''}
          data-error="${errId}"
        >${escapeHtml(val)}</textarea>
        <div id="${errId}" class="field-error-msg">${icon('alertCircle', 13)} 请填写${escapeHtml(f.name)}</div>
      `;
    } else if (f.type === 'number') {
      controlHtml = `
        <input
          id="fld-${f.key}"
          name="${f.key}"
          type="number"
          inputmode="decimal"
          min="0"
          class="field-control"
          value="${escapeHtml(val)}"
          placeholder="${escapeHtml(f.placeholder || '')}"
          ${f.required ? 'required' : ''}
          data-error="${errId}"
        >
        <div id="${errId}" class="field-error-msg">${icon('alertCircle', 13)} 请输入有效的${escapeHtml(f.name)}</div>
      `;
    } else {
      controlHtml = `
        <input
          id="fld-${f.key}"
          name="${f.key}"
          type="text"
          class="field-control"
          value="${escapeHtml(val)}"
          placeholder="${escapeHtml(f.placeholder || '')}"
          ${f.required ? 'required' : ''}
          data-error="${errId}"
        >
        <div id="${errId}" class="field-error-msg">${icon('alertCircle', 13)} 请填写${escapeHtml(f.name)}</div>
      `;
    }

    return `
      <div class="field-group ${isAi ? 'is-ai-filled' : ''}" data-group-key="${f.key}">
        <div class="field-head">
          <label class="field-label" ${f.widget !== 'chips' ? `for="fld-${f.key}"` : ''}>
            ${escapeHtml(f.name)}${reqMark}
          </label>
          <div style="display:flex;align-items:center;gap:6px;">
            ${aiTag}
            ${voiceBtn}
          </div>
        </div>
        ${controlHtml}
      </div>
    `;
  };

  container.innerHTML = `
    <div class="screen-pad screen-enter">
      <!-- 顶部单据头与一句话语音自动填全表 -->
      <div class="form-voice-strip">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:38px;height:38px;border-radius:11px;background:rgba(216,184,128,0.16);color:var(--gold-300);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${icon(typeInfo.icon, 20)}
          </div>
          <div class="form-voice-strip-text">
            <strong>${escapeHtml(typeInfo.name)}</strong>
            <span>${escapeHtml(typeInfo.modeLabel)} · 支持语音一键自动填全表</span>
          </div>
        </div>
        <button type="button" class="btn btn-gold btn-sm" id="formVoiceFillAllBtn">
          ${icon('mic', 14)} 语音填表
        </button>
      </div>

      ${
        savedDraft && !params.fromDraft && !params.prefill
          ? `
        <div class="form-alert-tip" style="justify-content:space-between;align-items:center;">
          <span>检测到上次保存的草稿（${escapeHtml(savedDraft.updatedAt)}）</span>
          <button type="button" class="btn btn-outline btn-sm" id="restoreSavedDraftBtn">恢复草稿</button>
        </div>`
          : ''
      }

      <!-- 印章外带合规联动提示条 -->
      <div id="sealRuleBanner" class="form-alert-tip" style="display:none;">
        ${icon('shieldAlert', 16)}
        <span>已选择<b>印章/证照外带使用</b>，按网点风控规范已为您自动推荐审批人为「支行行长-周行长」，请补充外带目的地。</span>
      </div>

      <form id="workOrderForm" class="card" novalidate>
        ${fieldsDef.map(renderFieldHtml).join('')}

        <div class="btn-row" style="margin-top:20px;">
          <button type="button" class="btn btn-outline" id="saveDraftBtn">
            ${icon('save', 16)} 保存草稿
          </button>
          <button type="submit" class="btn btn-primary">
            提交审批
          </button>
        </div>
      </form>
    </div>
  `;

  const form = container.querySelector('#workOrderForm');
  attachAccessibleValidation(form);

  const collectFormValues = () => {
    const out = {};
    fieldsDef.forEach((f) => {
      const el = form.querySelector(`[name="${f.key}"]`);
      if (el) out[f.key] = el.value.trim();
    });
    return out;
  };

  const applyValueToField = (key, val, markAi = false) => {
    const hiddenOrInput = form.querySelector(`[name="${key}"]`);
    if (hiddenOrInput) hiddenOrInput.value = val;

    const chipGroup = form.querySelector(`[data-chip-key="${key}"]`);
    if (chipGroup) {
      chipGroup.querySelectorAll('.choice-chip').forEach((btn) => {
        const matched = btn.dataset.chipVal === val;
        btn.classList.toggle('is-selected', matched);
        btn.setAttribute('aria-checked', matched ? 'true' : 'false');
      });
      const errNode = form.querySelector(`#err-${key}`);
      if (errNode && val) errNode.classList.remove('is-visible');
    }

    if (markAi) {
      const grp = form.querySelector(`[data-group-key="${key}"]`);
      if (grp) grp.classList.add('is-ai-filled');
    }

    syncSealComplianceRule();
  };

  const syncSealComplianceRule = () => {
    if (type !== 'seal') return;
    const takeOutVal = form.querySelector('[name="take_out"]')?.value || '';
    const isOut = takeOutVal.startsWith('是');
    const banner = container.querySelector('#sealRuleBanner');
    if (banner) banner.style.display = isOut ? 'flex' : 'none';
    if (isOut) {
      const approverInput = form.querySelector('[name="approver"]');
      if (approverInput && approverInput.value !== '支行行长-周行长') {
        approverInput.value = '支行行长-周行长';
        const grp = form.querySelector('[data-chip-key="approver"]');
        grp?.querySelectorAll('.choice-chip').forEach((b) => {
          const ok = b.dataset.chipVal === '支行行长-周行长';
          b.classList.toggle('is-selected', ok);
          b.setAttribute('aria-checked', ok ? 'true' : 'false');
        });
      }
    }
  };

  // 胶囊点击选择
  form.querySelectorAll('[data-chip-key]').forEach((group) => {
    const key = group.dataset.chipKey;
    group.querySelectorAll('.choice-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        applyValueToField(key, chip.dataset.chipVal);
      });
    });
  });

  // 快捷时间/日期预设
  form.querySelectorAll('[data-set-field]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyValueToField(btn.dataset.setField, btn.dataset.setVal);
    });
  });

  // 单字段语音听写
  form.querySelectorAll('[data-field-voice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.fieldVoice;
      const def = fieldsDef.find((f) => f.key === key);
      openVoiceDialog({
        title: `语音听写 · ${def?.name || ''}`,
        hint: '识别完成后将直接填入当前文本框，无需手动打字',
        onResult: (txt) => {
          const el = form.querySelector(`[name="${key}"]`);
          if (el) {
            el.value = el.value.trim() ? `${el.value.trim()} ${txt}` : txt;
            el.dispatchEvent(new Event('input', { bubbles: true }));
          }
          showToast(`已语音填入「${def?.name}」`);
        }
      });
    });
  });

  // 顶部「语音填全表」
  container.querySelector('#formVoiceFillAllBtn').addEventListener('click', () => {
    openVoiceDialog({
      title: `语音一键填充 · ${typeInfo.shortName}`,
      hint: `试试说：“${typeInfo.samplePrompt.slice(0, 30)}…”`,
      onResult: (txt) => {
        const parsed = parseNaturalLanguageOrder(txt, { type, fields: collectFormValues(), confidences: {} });
        if (parsed.matched) {
          let filledCount = 0;
          Object.entries(parsed.fields).forEach(([k, v]) => {
            if (fieldsDef.some((f) => f.key === k) && v) {
              applyValueToField(k, v, true);
              filledCount += 1;
            }
          });
          showToast(`已智能填充 ${filledCount} 项字段，请核对后提交`);
        } else {
          showToast('已识别文本，请补充更多关键信息');
        }
      }
    });
  });

  // 恢复草稿
  container.querySelector('#restoreSavedDraftBtn')?.addEventListener('click', () => {
    nav.go('form', { type, fromDraft: true });
  });

  // 保存草稿
  container.querySelector('#saveDraftBtn').addEventListener('click', () => {
    store.saveDraft(type, collectFormValues());
    showToast('草稿已保存至本机，可随时继续填写');
  });

  // 提交表单校验（兼容胶囊控件与原生输入控件）
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let chipValid = true;
    let firstInvalidEl = null;

    form.querySelectorAll('input[data-required-chip="1"]').forEach((hidden) => {
      const key = hidden.name;
      const errNode = form.querySelector(`#err-${key}`);
      if (!hidden.value.trim()) {
        chipValid = false;
        errNode?.classList.add('is-visible');
        if (!firstInvalidEl) firstInvalidEl = form.querySelector(`[data-chip-key="${key}"]`);
      } else {
        errNode?.classList.remove('is-visible');
      }
    });

    const nativeValid = form.reportValidity();
    if (!chipValid || !nativeValid) {
      if (firstInvalidEl && nativeValid) {
        firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      showToast('请先完善标红的必填项');
      return;
    }

    const finalValues = collectFormValues();
    const created = store.createOrder(type, finalValues, sourceLabel);
    showToast(`工单 ${created.id} 已提交，进入审批流转`);
    nav.go('detail', { orderId: created.id });
  });

  syncSealComplianceRule();
}
