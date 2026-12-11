// Petites briques d'interface. Tout texte passe par textContent (jamais de HTML injecté).

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function clear(el, ...children) {
  el.replaceChildren();
  append(el, children);
  return el;
}

// ---- Panneaux du bas (bottom sheets) avec retour Android ----
const stack = [];
let ignorePop = 0;
window.addEventListener('popstate', () => {
  if (ignorePop > 0) { ignorePop--; return; }
  const top = stack[stack.length - 1];
  if (top) top.dismiss();
});

export function openSheet({ title, build, onClose, className = '', noHistory = false }) {
  const body = h('div', { class: 'sheet-body' });
  const titleEl = h('h2', { text: title });
  const panel = h('div', { class: `sheet ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'sheet-head' },
      titleEl,
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Fermer', onclick: () => close() }, '✕')),
    body);
  const backdrop = h('div', { class: 'sheet-backdrop', onclick: () => close() });
  const wrap = h('div', { class: 'sheet-wrap' }, backdrop, panel);
  document.body.append(wrap);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('open')));

  let closed = false;
  const entry = { dismiss };
  stack.push(entry);
  if (!noHistory) history.pushState({ sheet: stack.length }, '');

  function dismiss() {
    if (closed) return;
    closed = true;
    stack.splice(stack.indexOf(entry), 1);
    wrap.classList.remove('open');
    setTimeout(() => wrap.remove(), 260);
    if (!stack.length) document.body.classList.remove('no-scroll');
    onClose?.();
  }
  function close() {
    if (closed) return;
    dismiss();
    if (!noHistory) { ignorePop++; history.back(); }
  }
  const api = { close, body, setTitle: (t) => { titleEl.textContent = t; } };
  build(body, close, api);
  return api;
}

export function confirmDialog({ title, message, okLabel = 'Confirmer', danger = false }) {
  return new Promise((resolve) => {
    let answered = false;
    openSheet({
      title,
      noHistory: true,
      className: 'sheet-small',
      onClose: () => { if (!answered) resolve(false); },
      build(body, close) {
        body.append(
          h('p', { class: 'muted', text: message }),
          h('div', { class: 'row gap end' },
            h('button', { class: 'btn ghost', type: 'button', onclick: () => close() }, 'Annuler'),
            h('button', { class: `btn ${danger ? 'danger' : 'primary'}`, type: 'button', onclick: () => { answered = true; resolve(true); close(); } }, okLabel)),
        );
      },
    });
  });
}

let toastTimer;
export function toast(msg, { error = false } = {}) {
  let el = document.getElementById('toast');
  if (!el) { el = h('div', { id: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(el); }
  el.textContent = msg;
  el.className = `show${error ? ' error' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, 2600);
}

export function stepper(value, { min = 0, max = 20, onChange, label }) {
  let v = value;
  const out = h('span', { class: 'stepper-value', 'aria-live': 'polite', text: String(v) });
  const set = (n) => {
    n = Math.max(min, Math.min(max, n));
    if (n === v) return;
    v = n;
    out.textContent = String(v);
    onChange(v);
  };
  const el = h('div', { class: 'stepper', role: 'group', 'aria-label': label },
    h('button', { type: 'button', class: 'step-btn', 'aria-label': 'Moins', onclick: () => set(v - 1) }, '−'),
    out,
    h('button', { type: 'button', class: 'step-btn', 'aria-label': 'Plus', onclick: () => set(v + 1) }, '+'));
  el.setValue = (n) => { v = n; out.textContent = String(n); };
  el.setMin = (n) => { min = n; };
  return el;
}

export function chip(label, { active = false, onclick, className = '' } = {}) {
  return h('button', { type: 'button', class: `chip ${active ? 'active' : ''} ${className}`, 'aria-pressed': active ? 'true' : 'false', onclick }, label);
}

export function checkbox(checked, onchange, label) {
  return h('input', { type: 'checkbox', class: 'check', checked, 'aria-label': label, onchange: (e) => onchange(e.target.checked) });
}

// Réduit une photo choisie sur le téléphone : image complète (≈ 900 px) + vignette carrée.
export async function processImage(file) {
  const img = await loadImage(file);
  const full = drawScaled(img, 900, false, 0.72, 650000);
  const thumb = drawScaled(img, 200, true, 0.7, 40000);
  return { full, thumb };
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image illisible')); };
    img.src = url;
  });
}

function drawScaled(img, max, square, quality, maxChars) {
  const w = img.naturalWidth;
  const hgt = img.naturalHeight;
  let sx = 0; let sy = 0; let sw = w; let sh = hgt;
  if (square) {
    const s = Math.min(w, hgt);
    sx = (w - s) / 2; sy = (hgt - s) / 2; sw = s; sh = s;
  }
  const scale = Math.min(1, max / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  let q = quality;
  let data = canvas.toDataURL('image/jpeg', q);
  while (data.length > maxChars && q > 0.3) {
    q -= 0.1;
    data = canvas.toDataURL('image/jpeg', q);
  }
  return data;
}
