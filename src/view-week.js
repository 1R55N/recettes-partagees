// Onglet Semaine : calendrier midi / soir, cantine, nombre de personnes, restes.
import { h, clear, openSheet, stepper, chip } from './ui.js';
import { state, onChange, saveSlot, clearSlot, setWeek, addLeftoversTo } from './store.js';
import {
  weekDays, SLOTS, slotId, parseIso, isoDate, mondayOf, addDays,
  slotsAfter, portionsOf, mealsCount, leftoversSummary, memberGroups, groupIsAway,
} from './logic.js';
import { openRecipePicker, recipeThumb, openRecipeDetail } from './view-recipes.js';

const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const dfShort = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const AWAY_LABEL = { midi: 'À la cantine / au boulot', soir: 'Absent ce soir' };
const ALL_AWAY_LABEL = { midi: '🏢 Tout le monde à la cantine / au boulot', soir: '🚪 Personne à la maison' };
const LEFTOVER_DAYS = 7; // les restes se placent sur les 7 jours qui suivent

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;
const dayIndex = (iso) => (parseIso(iso).getDay() + 6) % 7;

export function weekLabel(mondayIso) {
  const m = parseIso(mondayIso);
  return `${dfShort.format(m)} – ${dfShort.format(addDays(m, 6))}`;
}

// « mardi midi », avec la date si le créneau n'est pas dans la semaine affichée.
export function slotName(id) {
  const date = id.slice(0, 10);
  const day = DAY_NAMES[dayIndex(date)].toLowerCase();
  const label = (SLOTS.find((s) => s.id === id.slice(11))?.label || '').toLowerCase();
  return weekDays(state.week).includes(date) ? `${day} ${label}` : `${day} ${dfShort.format(parseIso(date))} ${label}`;
}

const dishNames = (ids) => (ids || []).map((rid) => state.recipes.get(rid)?.name).filter(Boolean).join(', ');

// Navigation de semaine partagée par les onglets Semaine et Courses.
export function weekNav() {
  const m = parseIso(state.week);
  const current = isoDate(mondayOf(new Date()));
  return h('div', { class: 'week-nav' },
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Semaine précédente', onclick: () => setWeek(isoDate(addDays(m, -7))) }, '‹'),
    h('div', { class: 'week-title' },
      h('strong', { text: state.week === current ? 'Cette semaine' : `Semaine du ${dfShort.format(m)}` }),
      h('span', { class: 'muted small', text: weekLabel(state.week) })),
    state.week !== current
      ? h('button', { type: 'button', class: 'chip', onclick: () => setWeek(current) }, 'Aujourd\'hui')
      : null,
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Semaine suivante', onclick: () => setWeek(isoDate(addDays(m, 7))) }, '›'));
}

function slotInfo(id) {
  const data = state.plan.get(id);
  const groups = memberGroups(state.members);
  const away = groups.filter((g) => groupIsAway(g, data?.away)).map((g) => g.name);
  const allAway = !!data && groups.length > 0 && away.length >= groups.length;
  const dishes = (data?.dishes || []).map((rid) => [rid, state.recipes.get(rid)]).filter(([, r]) => r);
  const leftovers = data?.leftovers || [];
  return { data, away, allAway, dishes, leftovers };
}

function slotRow(date, slot, summary) {
  const id = slotId(date, slot.id);
  const { data, away, allAway, dishes, leftovers } = slotInfo(id);
  const awayIcon = slot.id === 'midi' ? '🏢' : '🚪';
  const cooking = dishes.length > 0 && portionsOf(data) > 0;
  let content;
  if (allAway && !cooking && !leftovers.length) {
    content = h('span', { class: 'slot-away', text: ALL_AWAY_LABEL[slot.id] });
  } else if (dishes.length || leftovers.length || data?.note) {
    const meta = [];
    if (dishes.length || leftovers.length) meta.push(`👥 ${data.servings}`);
    if (dishes.length && portionsOf(data) > (Number(data.servings) || 0)) meta.push(`🍳 pour ${portionsOf(data)}`);
    const s = summary.get(id);
    if (s) meta.push(s.remaining > 0 ? `♻️ ${plural(s.remaining, 'portion')} à placer` : `♻️ → ${s.targets.map(slotName).join(', ')}`);
    if (away.length) meta.push(`${awayIcon} ${away.join(', ')}`);
    if (data?.note) meta.push(data.note);
    content = h('span', { class: 'slot-content' },
      dishes.map(([, r]) => h('span', { class: 'dish' }, recipeThumb(r, 'thumb-xs'), h('span', { text: r.name }))),
      leftovers.map((l) => h('span', { class: 'dish leftover' },
        h('span', { class: 'lo-icon', 'aria-hidden': 'true', text: '♻️' }),
        h('span', { text: `${dishNames(l.dishes) || 'Restes'} · restes de ${slotName(l.from)}` }))),
      h('span', { class: 'slot-meta muted small', text: meta.join(' · ') }));
  } else if (away.length) {
    content = h('span', { class: 'slot-content' },
      h('span', { class: 'muted', text: '+ Choisir un plat' }),
      h('span', { class: 'slot-meta muted small', text: `${awayIcon} ${away.join(', ')}` }));
  } else {
    content = h('span', { class: 'slot-empty', text: '+ Ajouter' });
  }
  const names = [...dishes.map(([, r]) => r.name), ...leftovers.map((l) => `restes ${dishNames(l.dishes)}`)].join(', ');
  return h('button', {
    type: 'button', class: `slot ${dishes.length || leftovers.length ? 'filled' : ''} ${allAway && !cooking ? 'away' : ''}`,
    'aria-label': `${slot.label} : ${allAway && !cooking && !leftovers.length ? ALL_AWAY_LABEL[slot.id] : names || 'vide'}`,
    onclick: () => openSlotSheet(date, slot),
  }, h('span', { class: 'slot-label', text: slot.label }), content);
}

export const weekView = {
  root: null,
  mount(root) {
    weekView.root = root;
    weekView.update();
    const today = document.getElementById(`day-${isoDate(new Date())}`);
    if (today && state.week === isoDate(mondayOf(new Date()))) today.scrollIntoView({ block: 'start' });
  },
  update() {
    const root = weekView.root;
    if (!root) return;
    const today = isoDate(new Date());
    const summary = leftoversSummary(state.plan);
    clear(root, weekNav(), weekDays(state.week).map((d, idx) => h('section', { class: `day-card ${d === today ? 'today' : ''}`, id: `day-${d}` },
      h('div', { class: 'day-head' },
        h('strong', { text: DAY_NAMES[idx] }),
        h('span', { class: 'muted', text: dfShort.format(parseIso(d)) }),
        d === today ? h('span', { class: 'badge', text: 'Aujourd\'hui' }) : null),
      SLOTS.map((s) => slotRow(d, s, summary)))));
  },
};

// ---------- Restes : retirer / choisir le créneau ----------
function removeLeftovers(targetId, fromId) {
  const base = state.plan.get(targetId);
  if (!base) return;
  const leftovers = (base.leftovers || []).filter((l) => l.from !== fromId);
  const empty = !leftovers.length && !(base.dishes || []).length && !(base.away || []).length && !String(base.note || '').trim();
  if (empty) clearSlot(targetId);
  else saveSlot(targetId, { ...base, leftovers });
}

function openLeftoverTargetPicker(fromId, onPick) {
  openSheet({
    title: 'Placer les restes',
    build(body, close) {
      const rows = slotsAfter(fromId, LEFTOVER_DAYS * SLOTS.length).map((tid) => {
        const t = state.plan.get(tid);
        const already = (t?.leftovers || []).some((l) => l.from === fromId);
        const busy = [dishNames(t?.dishes), ...(t?.leftovers || []).map((l) => `restes ${dishNames(l.dishes)}`)].filter(Boolean).join(', ');
        return h('button', {
          type: 'button', class: `target-row ${already ? 'on' : ''}`, disabled: already,
          onclick: () => { onPick(tid); close(); },
        },
          h('strong', { text: slotName(tid) }),
          h('span', { class: 'muted small', text: already ? '✓ restes déjà prévus ici' : busy || 'libre' }));
      });
      body.append(h('p', { class: 'muted small', text: 'Choisissez le repas où vous mangerez les restes.' }), h('div', { class: 'target-list' }, rows));
    },
  });
}

// ---------- Édition d'un créneau ----------
function openSlotSheet(date, slot) {
  const id = slotId(date, slot.id);
  const def = state.household?.defaultServings || 4;
  const cur = state.plan.get(id);
  const local = {
    dishes: [...(cur?.dishes || [])],
    servings: cur?.servings ?? def,
    away: [...(cur?.away || [])],
    note: cur?.note || '',
    cook: cur?.cook ?? null,
    leftovers: (cur?.leftovers || []).map((l) => ({ ...l })),
  };
  const dayName = DAY_NAMES[dayIndex(date)];
  let off;

  const effectiveCook = () => (local.dishes.length && local.cook > local.servings ? local.cook : null);
  const save = () => {
    if (!local.dishes.length && !local.leftovers.length && !local.away.length && !local.note.trim()) clearSlot(id);
    else saveSlot(id, { ...local, cook: effectiveCook(), note: local.note.trim() });
  };

  openSheet({
    title: `${dayName} ${dfShort.format(parseIso(date))} · ${slot.label}`,
    onClose: () => off?.(),
    build(body, close) {
      const awayBox = h('div', { class: 'chips wrap' });
      const dishesBox = h('div', { class: 'dish-list' });
      const cookBox = h('div', { class: 'cook-box' });
      const leftoversBox = h('div', { class: 'field' });
      const allAwayMsg = h('p', { class: 'notice' });

      const cookStep = stepper(portionsOf(local), {
        min: local.servings, max: 40, label: 'Portions à cuisiner',
        onChange: (v) => { local.cook = v > local.servings ? v : null; save(); draw(); },
      });
      const serv = stepper(local.servings, {
        min: 0, max: 30, label: 'Personnes qui mangent à ce repas',
        onChange: (v) => { local.servings = v; syncCook(); save(); draw(); },
      });
      // Les portions cuisinées ne descendent jamais sous le nombre de mangeurs.
      function syncCook() {
        cookStep.setMin(local.servings);
        if (local.cook !== null && local.cook <= local.servings) local.cook = null;
        cookStep.setValue(portionsOf(local));
      }

      // Plan tel qu'il sera une fois ce créneau enregistré (pour le calcul des restes).
      const planWithLocal = () => {
        const plan = new Map(state.plan);
        plan.set(id, { ...local, cook: effectiveCook() });
        return plan;
      };

      const drawCook = () => {
        if (!local.dishes.length) { clear(cookBox); return; }
        const portions = portionsOf(local);
        const extra = portions - local.servings;
        const children = [
          h('div', { class: 'row between center' }, h('span', { class: 'field-label', text: '🍳 Cuisiner pour' }), cookStep),
        ];
        if (extra <= 0) {
          if (local.servings > 0) {
            children.push(chip(`♻️ Faire ×2 pour avoir des restes (${local.servings * 2} portions)`, {
              className: 'wrap-chip',
              onclick: () => { local.cook = local.servings * 2; cookStep.setValue(local.cook); save(); draw(); },
            }));
          }
        } else {
          const meals = mealsCount(portions, local.servings);
          const s = leftoversSummary(planWithLocal()).get(id) || { remaining: extra, targets: [] };
          const spare = local.servings > 0 ? portions % local.servings : 0;
          children.push(h('p', { class: 'lo-info' },
            local.servings > 0
              ? `${plural(portions, 'portion')} pour ${plural(local.servings, 'personne')} = ${meals} repas (dont ${meals - 1} de restes)${spare ? ` + ${plural(spare, 'portion')}` : ''}`
              : `${plural(portions, 'portion')} à manger plus tard`));
          for (const tid of s.targets) {
            children.push(h('div', { class: 'dish-row' },
              h('span', { class: 'lo-target', text: `♻️ Restes → ${slotName(tid)} · 👥 ${state.plan.get(tid)?.servings ?? 0}` }),
              h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Ne plus prévoir les restes ${slotName(tid)}`, onclick: () => removeLeftovers(tid, id) }, '✕')));
          }
          if (s.remaining > 0) {
            const entry = () => ({ from: id, dishes: [...local.dishes] });
            const place = (tid) => {
              const t = state.plan.get(tid);
              const n = t?.servings ?? Math.min(s.remaining, local.servings || def);
              addLeftoversTo(tid, entry(), Math.max(1, n));
            };
            const next = slotsAfter(id, LEFTOVER_DAYS * SLOTS.length)
              .find((tid) => !(state.plan.get(tid)?.leftovers || []).some((l) => l.from === id));
            children.push(h('p', { class: 'muted small', text: `${plural(s.remaining, 'portion')} de restes à placer :` }),
              h('div', { class: 'row gap wrap' },
                next ? h('button', { type: 'button', class: 'btn primary small-btn', onclick: () => place(next) }, `Au prochain repas (${slotName(next)})`) : null,
                h('button', { type: 'button', class: 'btn ghost small-btn', onclick: () => openLeftoverTargetPicker(id, place) }, 'Autre repas…')));
          }
        }
        clear(cookBox, children);
      };

      const drawLeftovers = () => {
        const summary = leftoversSummary(state.plan);
        const minId = slotId(isoDate(addDays(parseIso(date), -LEFTOVER_DAYS)), 'midi');
        const used = new Set(local.leftovers.map((l) => l.from));
        const available = [...summary.entries()]
          .filter(([src, s]) => src < id && src >= minId && s.remaining > 0 && !used.has(src))
          .sort(([a], [b]) => (a < b ? 1 : -1));
        if (!local.leftovers.length && !available.length) { clear(leftoversBox); return; }
        clear(leftoversBox,
          h('span', { text: '♻️ Restes' }),
          local.leftovers.map((l, idx) => h('div', { class: 'dish-row' },
            h('span', { class: 'lo-target' }, h('strong', { text: dishNames(l.dishes) || 'Restes' }), h('span', { class: 'muted small', text: ` · de ${slotName(l.from)}` })),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Retirer ces restes', onclick: () => { local.leftovers.splice(idx, 1); save(); draw(); } }, '✕'))),
          available.length
            ? h('div', { class: 'chips wrap' }, available.map(([src, s]) => chip(`+ ${dishNames(state.plan.get(src)?.dishes) || 'Restes'} (${slotName(src)}, ${plural(s.remaining, 'portion')})`, {
              className: 'wrap-chip',
              onclick: () => {
                local.leftovers.push({ from: src, dishes: [...(state.plan.get(src)?.dishes || [])] });
                if (!local.servings) { local.servings = Math.min(s.remaining, Math.max(1, def - local.away.length)); serv.setValue(local.servings); syncCook(); }
                save(); draw();
              },
            })))
            : null);
      };

      const draw = () => {
        // Une puce par personne (même prénom = même personne, quel que soit le nombre d'appareils).
        const groups = memberGroups(state.members);
        clear(awayBox, groups.length
          ? groups.map((g) => chip(`${groupIsAway(g, local.away) ? '✓ ' : ''}${g.name}${g.ids.includes(state.uid) ? ' (moi)' : ''}`, {
            active: groupIsAway(g, local.away),
            onclick: () => {
              const others = local.away.filter((x) => !g.ids.includes(x));
              if (groupIsAway(g, local.away)) { local.away = others; local.servings += 1; } else { local.away = [...others, ...g.ids]; local.servings = Math.max(0, local.servings - 1); }
              serv.setValue(local.servings);
              syncCook();
              save();
              draw();
            },
          }))
          : h('span', { class: 'muted small', text: 'Les membres du foyer apparaîtront ici.' }));
        const allAway = groups.length > 0 && groups.every((g) => groupIsAway(g, local.away));
        allAwayMsg.textContent = allAway ? `${ALL_AWAY_LABEL[slot.id]} : rien à cuisiner pour ce repas.` : '';
        allAwayMsg.hidden = !allAway;
        clear(dishesBox, local.dishes.length
          ? local.dishes.map((rid, idx) => {
            const r = state.recipes.get(rid);
            return h('div', { class: 'dish-row' },
              h('button', { type: 'button', class: 'recipe-main', onclick: () => r && openRecipeDetail(rid) },
                recipeThumb(r, 'thumb-s'), h('span', { class: 'recipe-name', text: r ? r.name : 'Recette supprimée' })),
              h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Retirer ce plat', onclick: () => { local.dishes.splice(idx, 1); save(); draw(); } }, '✕'));
          })
          : h('p', { class: 'muted small', text: 'Aucun plat prévu.' }));
        drawCook();
        drawLeftovers();
      };

      const note = h('input', {
        class: 'input', value: local.note, placeholder: 'Note (resto, invités…)', 'aria-label': 'Note',
        onchange: (e) => { local.note = e.target.value; save(); },
      });

      body.append(
        h('div', { class: 'field' }, h('span', { text: `${slot.id === 'midi' ? '🏢' : '🚪'} ${AWAY_LABEL[slot.id]}` }), awayBox, allAwayMsg),
        h('div', { class: 'row between center' }, h('span', { class: 'field-label', text: '👥 Mangent à ce repas' }), serv),
        h('div', { class: 'field' }, h('span', { text: '🍽️ Au menu' }), dishesBox,
          h('button', {
            type: 'button', class: 'btn ghost', onclick: () => openRecipePicker({
              title: `${dayName} · ${slot.label}`,
              onPick: (rid) => {
                if (!local.dishes.includes(rid)) local.dishes.push(rid);
                if (!local.servings) { local.servings = def - local.away.length || 1; serv.setValue(local.servings); syncCook(); }
                save(); draw();
              },
            }),
          }, '+ Ajouter une recette')),
        cookBox,
        leftoversBox,
        h('label', { class: 'field' }, h('span', { text: '📝 Note' }), note),
        h('div', { class: 'row gap end' },
          h('button', { type: 'button', class: 'btn danger-ghost', onclick: () => { clearSlot(id); close(); } }, 'Vider'),
          h('button', { type: 'button', class: 'btn primary', onclick: () => { if (note.value !== local.note) { local.note = note.value; save(); } close(); } }, 'Terminé')));
      draw();
      off = onChange(draw);
    },
  });
}
