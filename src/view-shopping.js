// Onglet Courses : ingrédients des recettes de la semaine, divers, vue « En magasin » par rayon.
import { h, clear, openSheet, toast, chip, checkbox } from './ui.js';
import {
  state, setChecked, addExtra, updateExtra, deleteExtra, clearCheckedExtras, addPantry, pantryKeys, memberName,
} from './store.js';
import { AISLES, QUICK_EXTRAS } from './data.js';
import { buildShoppingList, weekDays, normKey } from './logic.js';
import { weekNav } from './view-week.js';
import { guessAisle, aisleSelect } from './view-recipes.js';

const SEGMENTS = [
  { id: 'magasin', label: 'En magasin' },
  { id: 'recettes', label: 'Recettes' },
  { id: 'divers', label: 'Divers' },
];
let seg = localStorage.getItem('recettes.seg') || 'magasin';
let goTo = () => {};
const aisleOrder = new Map(AISLES.map((a, i) => [a.id, i]));
const aisleOf = (id) => AISLES.find((a) => a.id === id) || AISLES[AISLES.length - 1];

export function computeShopping() {
  const { items, excluded } = buildShoppingList(state.plan, state.recipes, pantryKeys(), weekDays(state.week));
  for (const it of items) it.checked = state.checks.has(it.key);
  const extras = [...state.extras.entries()].map(([id, e]) => ({ id, ...e }));
  return { items, excluded, extras };
}

export function remainingCount() {
  if (!state.week) return 0;
  const { items, extras } = computeShopping();
  return items.filter((i) => !i.checked).length + extras.filter((e) => !e.checked).length;
}

function groupByAisle(list) {
  const groups = new Map();
  for (const it of list) {
    const a = aisleOrder.has(it.aisle) ? it.aisle : 'autre';
    if (!groups.has(a)) groups.set(a, []);
    groups.get(a).push(it);
  }
  return [...groups.entries()].sort((x, y) => aisleOrder.get(x[0]) - aisleOrder.get(y[0]));
}

function aisleHead(id, count) {
  const a = aisleOf(id);
  return h('h3', { class: 'aisle-head' }, h('span', { 'aria-hidden': 'true', text: a.icon }), ` ${a.label}`, h('span', { class: 'muted small', text: count ? ` · ${count}` : ' · ✓' }));
}

let root;
let segBar;
let body;
let extraForm;
export const shoppingView = {
  mount(r, navigate) {
    root = r;
    goTo = navigate;
    segBar = h('div', { class: 'segmented', role: 'tablist' });
    body = h('div', { class: 'list' });
    extraForm = buildExtraForm();
    clear(root, h('div', { class: 'week-slot' }), segBar, extraForm, body);
    shoppingView.update();
  },
  update() {
    if (!root) return;
    root.querySelector('.week-slot').replaceChildren(weekNav());
    const data = computeShopping();
    const counts = {
      magasin: data.items.filter((i) => !i.checked).length + data.extras.filter((e) => !e.checked).length,
      recettes: data.items.filter((i) => !i.checked).length,
      divers: data.extras.filter((e) => !e.checked).length,
    };
    clear(segBar, SEGMENTS.map((s) => h('button', {
      type: 'button', role: 'tab', class: `seg ${seg === s.id ? 'active' : ''}`, 'aria-selected': seg === s.id ? 'true' : 'false',
      onclick: () => { seg = s.id; localStorage.setItem('recettes.seg', seg); shoppingView.update(); },
    }, s.label, counts[s.id] ? h('span', { class: 'count-pill', text: String(counts[s.id]) }) : null)));
    extraForm.hidden = seg !== 'divers';
    if (seg === 'recettes') drawRecipes(data);
    else if (seg === 'divers') drawExtras(data);
    else drawStore(data);
  },
};

function itemRow({ checked, onToggle, name, qty, sub, actions, tag }) {
  return h('div', { class: `item ${checked ? 'done' : ''}` },
    h('label', { class: 'item-main' },
      checkbox(checked, onToggle, name),
      h('span', { class: 'item-text' },
        h('span', { class: 'item-name' }, name, qty ? h('span', { class: 'item-qty', text: ` ${qty}` }) : null, tag ? h('span', { class: 'tag', text: tag }) : null),
        sub ? h('span', { class: 'muted small', text: sub }) : null)),
    actions);
}

// ---- Ingrédients des recettes ----
function drawRecipes({ items, excluded }) {
  if (!items.length) {
    return clear(body, h('div', { class: 'empty' },
      h('p', { text: 'Aucun ingrédient pour cette semaine.' }),
      h('p', { class: 'muted small', text: 'Ajoutez des recettes dans le calendrier : leurs ingrédients s\'additionnent ici automatiquement.' }),
      h('button', { type: 'button', class: 'btn primary', onclick: () => goTo('semaine') }, '🗓️ Aller au calendrier'),
      excluded.length ? h('p', { class: 'muted small', text: `Au placard : ${excluded.join(', ')}` }) : null));
  }
  clear(body,
    groupByAisle(items).map(([aisle, list]) => [aisleHead(aisle, list.length), list.map((it) => itemRow({
      checked: it.checked,
      onToggle: (c) => setChecked(it.key, c),
      name: it.name,
      qty: it.label,
      sub: it.sources.join(', '),
      actions: h('button', {
        type: 'button', class: 'icon-btn', title: 'On en a toujours à la maison', 'aria-label': `Toujours à la maison : ${it.name}`,
        onclick: () => { addPantry(it.name); toast(`« ${it.name} » ajouté au placard`); },
      }, '🏠'),
    }))]),
    h('p', { class: 'muted small hint' }, '🏠 = « on en a toujours » : l\'article part au placard et ne revient plus dans la liste.'),
    excluded.length ? h('div', { class: 'pantry-note' },
      h('span', { class: 'muted small', text: `Pas dans la liste car au placard : ${excluded.join(', ')}. ` }),
      h('button', { type: 'button', class: 'link', onclick: () => goTo('reglages') }, 'Gérer le placard')) : null);
}

// ---- Divers ----
function buildExtraForm() {
  let aisleTouched = false;
  const aisle = aisleSelect('autre', () => { aisleTouched = true; });
  const name = h('input', {
    class: 'input grow', placeholder: 'Article (ex. piles)', 'aria-label': 'Article à ajouter', enterkeyhint: 'done',
    oninput: (e) => { const g = guessAisle(e.target.value); if (g && !aisleTouched) aisle.value = g; },
  });
  const qty = h('input', { class: 'input qty', placeholder: 'Qté', 'aria-label': 'Quantité' });
  const quick = h('div', { class: 'chips scroll-x' });
  const form = h('form', {
    class: 'extra-form card',
    onsubmit: (e) => {
      e.preventDefault();
      const n = name.value.trim();
      if (!n) return;
      addExtra({ name: n.charAt(0).toUpperCase() + n.slice(1), aisle: aisle.value, qty: qty.value.trim() });
      name.value = ''; qty.value = ''; aisle.value = 'autre'; aisleTouched = false;
      name.focus();
    },
  },
  h('div', { class: 'row gap-s' }, name, qty),
  h('div', { class: 'row gap-s' }, aisle, h('button', { type: 'submit', class: 'btn primary' }, 'Ajouter')),
  h('span', { class: 'muted small', text: 'Fréquents :' }),
  quick);
  form.drawQuick = () => {
    const open = new Set([...state.extras.values()].filter((e) => !e.checked).map((e) => normKey(e.name)));
    clear(quick, QUICK_EXTRAS.filter(([n]) => !open.has(normKey(n))).map(([n, a]) => chip(`+ ${n}`, {
      onclick: () => { addExtra({ name: n, aisle: a }); toast(`« ${n} » ajouté`); },
    })));
  };
  return form;
}

function editExtra(e) {
  openSheet({
    title: 'Modifier l\'article',
    className: 'sheet-small',
    build(b, close) {
      const name = h('input', { class: 'input', value: e.name, 'aria-label': 'Nom' });
      const qty = h('input', { class: 'input', value: e.qty || '', placeholder: 'Quantité (ex. 2, 1 paquet)', 'aria-label': 'Quantité' });
      let aisle = e.aisle;
      b.append(h('form', {
        class: 'form',
        onsubmit: (ev) => { ev.preventDefault(); if (!name.value.trim()) return; updateExtra(e.id, { name: name.value.trim(), qty: qty.value.trim(), aisle }); close(); },
      },
      h('label', { class: 'field' }, h('span', { text: 'Article' }), name),
      h('label', { class: 'field' }, h('span', { text: 'Quantité' }), qty),
      h('label', { class: 'field' }, h('span', { text: 'Rayon' }), aisleSelect(aisle, (v) => { aisle = v; })),
      h('div', { class: 'row gap end' },
        h('button', { type: 'button', class: 'btn danger-ghost', onclick: () => { deleteExtra(e.id); close(); } }, 'Supprimer'),
        h('button', { type: 'submit', class: 'btn primary' }, 'Enregistrer'))));
    },
  });
}

function extraRow(e, withTag = false) {
  return itemRow({
    checked: !!e.checked,
    onToggle: (c) => updateExtra(e.id, { checked: c }),
    name: e.name,
    qty: e.qty,
    tag: withTag ? 'divers' : null,
    sub: e.by && e.by !== state.uid && state.members.has(e.by) ? `ajouté par ${memberName(e.by)}` : null,
    actions: h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Modifier ${e.name}`, onclick: () => editExtra(e) }, '✎'),
  });
}

function drawExtras({ extras }) {
  extraForm.drawQuick();
  const checked = extras.filter((e) => e.checked).length;
  const sorted = [...extras].sort((a, b) => (a.checked - b.checked) || a.name.localeCompare(b.name, 'fr'));
  clear(body,
    extras.length
      ? groupByAisle(sorted).map(([aisle, list]) => [aisleHead(aisle, list.length), list.map((e) => extraRow(e))])
      : h('p', { class: 'empty muted', text: 'Rien pour l\'instant. Ajoutez ce qui manque à la maison : dentifrice, liquide vaisselle…' }),
    checked ? h('button', { type: 'button', class: 'btn ghost full', onclick: () => clearCheckedExtras() }, `Retirer les articles cochés (${checked})`) : null);
}

// ---- En magasin : tout, trié par rayon ----
function drawStore({ items, extras }) {
  const all = [
    ...items.map((it) => ({ kind: 'r', aisle: it.aisle, name: it.name, checked: it.checked, it })),
    ...extras.map((e) => ({ kind: 'e', aisle: e.aisle, name: e.name, checked: !!e.checked, e })),
  ];
  if (!all.length) {
    return clear(body, h('div', { class: 'empty' },
      h('p', { text: 'La liste est vide.' }),
      h('p', { class: 'muted small', text: 'Planifiez des recettes dans la semaine ou ajoutez des articles dans « Divers ».' }),
      h('div', { class: 'row gap center-x' },
        h('button', { type: 'button', class: 'btn primary', onclick: () => goTo('semaine') }, '🗓️ Calendrier'),
        h('button', { type: 'button', class: 'btn ghost', onclick: () => { seg = 'divers'; shoppingView.update(); } }, '🧴 Divers'))));
  }
  const done = all.filter((x) => x.checked).length;
  const pct = Math.round((done / all.length) * 100);
  const checkedExtras = extras.filter((e) => e.checked).length;
  clear(body,
    h('div', { class: 'progress-wrap' },
      h('div', { class: 'row between' }, h('strong', { text: `${done} / ${all.length} dans le panier` }), h('span', { class: 'muted small', text: `${pct} %` })),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': all.length, 'aria-valuenow': done },
        h('div', { class: 'progress-bar', style: { width: `${pct}%` } }))),
    groupByAisle(all).map(([aisle, list]) => {
      list.sort((a, b) => (a.checked - b.checked) || a.name.localeCompare(b.name, 'fr'));
      return [aisleHead(aisle, list.filter((x) => !x.checked).length), list.map((x) => (x.kind === 'r'
        ? itemRow({ checked: x.checked, onToggle: (c) => setChecked(x.it.key, c), name: x.it.name, qty: x.it.label })
        : extraRow(x.e, true)))];
    }),
    checkedExtras ? h('button', { type: 'button', class: 'btn ghost full', onclick: () => clearCheckedExtras() }, `Retirer les divers cochés (${checkedExtras})`) : null);
}
