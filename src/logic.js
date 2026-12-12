// Fonctions pures : dates, normalisation des ingrédients, calcul de la liste de courses.

const pad = (n) => String(n).padStart(2, '0');

export const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseIso(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d, n) {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() + n);
  return r;
}

// Lundi de la semaine contenant la date.
export function mondayOf(d) {
  const day = (d.getDay() + 6) % 7; // 0 = lundi
  return addDays(d, -day);
}

export function weekDays(mondayIso) {
  const m = parseIso(mondayIso);
  return Array.from({ length: 7 }, (_, k) => isoDate(addDays(m, k)));
}

export const SLOTS = [
  { id: 'midi', label: 'Midi' },
  { id: 'soir', label: 'Soir' },
];

export const slotId = (dateIso, slot) => `${dateIso}_${slot}`;

// Créneaux qui suivent un créneau donné, dans l'ordre (midi → soir → lendemain midi…).
export function slotsAfter(id, count) {
  const out = [];
  let date = id.slice(0, 10);
  let idx = SLOTS.findIndex((s) => s.id === id.slice(11));
  while (out.length < count) {
    idx += 1;
    if (idx >= SLOTS.length) { idx = 0; date = isoDate(addDays(parseIso(date), 1)); }
    out.push(slotId(date, SLOTS[idx].id));
  }
  return out;
}

// ---- Restes ----
// Un créneau peut être cuisiné pour plus de personnes qu'il n'en mange (slot.cook) ;
// les portions en trop sont placées sur d'autres créneaux (slot.leftovers = [{ from, dishes }]).

// Portions à cuisiner : au moins le nombre de personnes qui mangent.
export const portionsOf = (slot) => Math.max(Number(slot?.servings) || 0, Number(slot?.cook) || 0);

// Nombre de repas couverts : 4 portions pour 2 personnes = 2 repas.
export const mealsCount = (portions, servings) => (servings > 0 ? Math.floor(portions / servings) : 0);

// Pour chaque créneau cuisiné en plus : portions en trop, portions déjà placées, reste à placer.
export function leftoversSummary(plan) {
  const out = new Map();
  for (const [id, slot] of plan) {
    const extra = portionsOf(slot) - (Number(slot.servings) || 0);
    if (extra > 0 && (slot.dishes || []).length) out.set(id, { extra, used: 0, remaining: extra, targets: [] });
  }
  const ids = [...plan.keys()].sort();
  for (const id of ids) {
    for (const l of plan.get(id).leftovers || []) {
      const s = out.get(l.from);
      if (!s) continue;
      s.used += Number(plan.get(id).servings) || 0;
      s.targets.push(id);
    }
  }
  for (const s of out.values()) s.remaining = Math.max(0, s.extra - s.used);
  return out;
}

// Clé de comparaison d'un nom d'ingrédient : minuscules, sans accents, sans pluriel simple.
export function normKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9' -]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 ? w.replace(/[sx]$/, '') : w))
    .join(' ');
}

const TO_BASE = { kg: ['g', 1000], g: ['g', 1], l: ['ml', 1000], cl: ['ml', 10], ml: ['ml', 1] };
const SPOONS = new Set(['c. à soupe', 'c. à café', 'pincée']);
const PLURALIZABLE = new Set(['tranche', 'boîte', 'sachet', 'gousse', 'botte', 'pincée', 'paquet', 'pot']);

export function toBase(qty, unit) {
  const conv = TO_BASE[unit];
  if (conv) return { qty: qty * conv[1], unit: conv[0] };
  return { qty, unit: unit || '' };
}

export function roundQty(q, unit) {
  if (!q || q <= 0) return 0;
  if (unit === 'g' || unit === 'ml') {
    const step = q < 100 ? 5 : 10;
    return Math.max(step, Math.ceil(q / step - 1e-9) * step);
  }
  if (SPOONS.has(unit)) return Math.max(0.5, Math.ceil(q * 2 - 1e-9) / 2);
  return Math.max(1, Math.ceil(q - 1e-9));
}

const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
export const fmtNum = (n) => nf.format(n);

export function fmtQty(qty, unit) {
  if (!qty) return '';
  if (unit === 'g') return qty >= 1000 ? `${fmtNum(qty / 1000)} kg` : `${fmtNum(qty)} g`;
  if (unit === 'ml') {
    if (qty >= 1000) return `${fmtNum(qty / 1000)} l`;
    if (qty % 10 === 0) return `${fmtNum(qty / 10)} cl`;
    return `${fmtNum(qty)} ml`;
  }
  if (!unit) return fmtNum(qty);
  return `${fmtNum(qty)} ${qty > 1 && PLURALIZABLE.has(unit) ? unit + 's' : unit}`;
}

// Quantité d'un ingrédient de recette, mise à l'échelle et lisible (fiche recette).
export function scaledLabel(ing, factor) {
  if (!ing.qty) return '';
  const b = toBase(Number(ing.qty) * factor, ing.unit);
  return fmtQty(roundQty(b.qty, b.unit), b.unit);
}

export const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/**
 * Construit la liste de courses de la semaine.
 * plan    : Map slotId -> { dishes: [recipeId], servings, cook?, leftovers? }
 *           (les restes ne coûtent rien : ils sont comptés dans les portions du repas d'origine)
 * recipes : Map recipeId -> recette
 * pantry  : Set de normKey toujours à la maison
 * Retourne { items: [...], excluded: [noms] } ; chaque item :
 * { key, name, qty, unit, label, aisle, sources: [noms de recettes] }
 */
export function buildShoppingList(plan, recipes, pantry, days) {
  const daySet = new Set(days);
  const acc = new Map();
  const excluded = new Map();
  for (const [id, slot] of plan) {
    if (!daySet.has(id.slice(0, 10))) continue;
    const portions = portionsOf(slot);
    if (portions <= 0) continue;
    for (const rid of slot.dishes || []) {
      const r = recipes.get(rid);
      if (!r) continue;
      const factor = portions / (Number(r.servings) || 4);
      for (const ing of r.ingredients || []) {
        const nk = normKey(ing.name);
        if (!nk) continue;
        if (pantry.has(nk)) { excluded.set(nk, capitalize(ing.name.trim())); continue; }
        const b = toBase((Number(ing.qty) || 0) * factor, ing.unit);
        const key = `${nk}|${b.unit}`;
        let it = acc.get(key);
        if (!it) {
          it = { key, name: capitalize(ing.name.trim()), qty: 0, unit: b.unit, aisle: ing.aisle || 'autre', sources: [] };
          acc.set(key, it);
        }
        it.qty += b.qty;
        if (!it.sources.includes(r.name)) it.sources.push(r.name);
      }
    }
  }
  const items = [...acc.values()].map((it) => {
    const qty = roundQty(it.qty, it.unit);
    return { ...it, qty, label: fmtQty(qty, it.unit) };
  });
  items.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  return { items, excluded: [...excluded.values()].sort((a, b) => a.localeCompare(b, 'fr')) };
}

// Membres regroupés par prénom : une même personne connectée depuis plusieurs téléphones
// ou navigateurs (chacun a son propre identifiant) n'apparaît qu'une fois.
// members : Map identifiant -> { name } ; retourne [{ key, name, ids: [identifiants] }] trié par prénom.
export function memberGroups(members) {
  const groups = new Map();
  for (const [id, m] of members) {
    const name = String(m?.name || '').trim();
    const key = normKey(name) || `#${id}`;
    let g = groups.get(key);
    if (!g) { g = { key, name: name || 'Quelqu\'un', ids: [] }; groups.set(key, g); }
    g.ids.push(id);
  }
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

// Une personne est absente si l'un de ses identifiants est dans la liste des absents.
export const groupIsAway = (group, away) => group.ids.some((id) => (away || []).includes(id));

// Identifiant aléatoire non devinable (lien d'invitation).
export function randomId(len = 20) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}
