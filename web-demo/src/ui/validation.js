/**
 * 遵循 Modern Web Guidance: validate-input-after-interaction
 * - 延迟到交互(blur/change)或提交后才呈现错误，避免页面加载时飘红
 * - 同步 aria-invalid 与 aria-describedby（仅在错误可见时关联错误提示 ID）
 * - 为不支持 :user-invalid 的旧浏览器提供 WeakMap fallback
 */

let announcerEl = null;
let announceTimer = null;

function ensureAnnouncer() {
  if (!announcerEl) {
    announcerEl = document.createElement('div');
    announcerEl.setAttribute('aria-live', 'polite');
    announcerEl.className = 'visually-hidden';
    document.body.appendChild(announcerEl);
  }
  return announcerEl;
}

function linkError(el, shown) {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
}

export function attachAccessibleValidation(formEl) {
  if (!formEl) return;
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const announcer = ensureAnnouncer();

  const syncControl = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    let isInvalid = false;

    if (supportsUserInvalid) {
      isInvalid = el.matches(':user-invalid');
    } else {
      const state = dirtyState.get(el);
      isInvalid = Boolean(state?.hasBlurred && !el.validity.valid);
      el.classList.toggle('user-invalid-fallback', isInvalid);
    }

    el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
    linkError(el, isInvalid);

    if (isInvalid && announce && el.dataset.error) {
      const errNode = document.getElementById(el.dataset.error);
      if (errNode) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
        announceTimer = setTimeout(() => {
          announcer.textContent = errNode.textContent.trim();
        }, 350);
      }
    }
  };

  formEl.querySelectorAll('input, select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  formEl.addEventListener(
    'blur',
    (e) => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea')) return;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasBlurred = true;
      dirtyState.set(el, st);
      syncControl(el, true);
    },
    true
  );

  formEl.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.matches?.('input, select, textarea')) return;
    const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    st.hasInteracted = true;
    dirtyState.set(el, st);
    syncControl(el, false);
  });

  formEl.addEventListener(
    'invalid',
    (e) => {
      const el = e.target;
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      syncControl(el, false);
    },
    true
  );
}
