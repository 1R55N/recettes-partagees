// Onglet Semaine : calendrier midi / soir, cantine, nombre de personnes.
import { h, clear, openSheet, stepper, chip } from './ui.js';
import { state, onChange, saveSlot, clearSlot, setWeek, memberName } from './store.js';
import { weekDays, SLOTS, slotId, parseIso, isoDate, mondayOf, addDays } from './logic.js';
import { openRecipePicker, recipeThumb, openRecipeDetail } from './view-recipes.js';

const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const dfShort = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const AWAY_LABEL = { midi: 'À la cantine / au boulot', soir: 'Absent ce soir' };
const ALL_AWAY_LABEL = { midi: '🏢 Tout le monde à la cantine / au boulot', soir: '🚪 Personne à la maison' };

export function weekLabel(mondayIso) {
  const m = parseIso(mondayIso);
  return `${dfShort.format(m)} – ${dfShort.format(addDays(m, 6))}`;
}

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
  const memberIds = [...state.members.keys()];
  const away = (data?.away || []).filter((m) => state.members.has(m));
  const allAway = !!data && memberIds.length > 0 && away.length >= memberIds.length;
  const dishes = (data?.dishes || []).map((rid) => [rid, state.recipes.get(rid)]).filter(([, r]) => r);
  return { data, away, allAway, dishes };
}

function slotRow(date, slot) {
  const id = slotId(date, slot.id);
  const { data, away, allAway, dishes } = slotInfo(id);
  let content;
  if (allAway) {
    content = h('span', { class: 'slot-away', text: ALL_AWAY_LABEL[slot.id] });
  } else if (dishes.length || data?.note) {
    content = h('span', { class: 'slot-content' },
      dishes.map(([, r]) => h('span', { class: 'dish' }, recipeThumb(r, 'thumb-xs'), h('span', { text: r.name }))),
      h('span', { class: 'slot-meta muted small' },
        dishes.length ? `👥 ${data.servings}` : null,
        away.length ? ` · ${slot.id === 'midi' ? '🏢' : '🚪'} ${away.map(memberName).join(', ')}` : null,
        data?.note ? ` · ${data.note}` : null));
  } else if (away.length) {
    content = h('span', { class: 'slot-content' },
      h('span', { class: 'muted', text: '+ Choisir un plat' }),
      h('span', { class: 'slot-meta muted small', text: `${slot.id === 'midi' ? '🏢' : '🚪'} ${away.map(memberName).join(', ')}` }));
  } else {
    content = h('span', { class: 'slot-empty', text: '+ Ajouter' });
  }
  return h('button', {
    type: 'button', class: `slot ${dishes.length ? 'filled' : ''} ${allAway ? 'away' : ''}`,
    'aria-label': `${slot.label} : ${allAway ? ALL_AWAY_LABEL[slot.id] : dishes.map(([, r]) => r.name).join(', ') || 'vide'}`,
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
    clear(root, weekNav(), weekDays(state.week).map((d, idx) => h('section', { class: `day-card ${d === today ? 'today' : ''}`, id: `day-${d}` },
      h('div', { class: 'day-head' },
        h('strong', { text: DAY_NAMES[idx] }),
        h('span', { class: 'muted', text: dfShort.format(parseIso(d)) }),
        d === today ? h('span', { class: 'badge', text: 'Aujourd\'hui' }) : null),
      SLOTS.map((s) => slotRow(d, s)))));
  },
};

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
  };
  const dayName = DAY_NAMES[(parseIso(date).getDay() + 6) % 7];
  let off;

  const save = () => {
    if (!local.dishes.length && !local.away.length && !local.note.trim()) clearSlot(id);
    else saveSlot(id, { ...local, note: local.note.trim() });
  };

  openSheet({
    title: `${dayName} ${dfShort.format(parseIso(date))} · ${slot.label}`,
    onClose: () => off?.(),
    build(body, close) {
      const awayBox = h('div', { class: 'chips wrap' });
      const dishesBox = h('div', { class: 'dish-list' });
      const allAwayMsg = h('p', { class: 'notice' });
      const serv = stepper(local.servings, { min: 0, max: 30, label: 'Nombre de personnes', onChange: (v) => { local.servings = v; save(); } });

      const draw = () => {
        const members = [...state.members.entries()];
        clear(awayBox, members.length
          ? members.map(([mid, m]) => chip(`${local.away.includes(mid) ? '✓ ' : ''}${m.name}${mid === state.uid ? ' (moi)' : ''}`, {
            active: local.away.includes(mid),
            onclick: () => {
              if (local.away.includes(mid)) { local.away = local.away.filter((x) => x !== mid); local.servings += 1; } else { local.away.push(mid); local.servings = Math.max(0, local.servings - 1); }
              serv.setValue(local.servings);
              save();
              draw();
            },
          }))
          : h('span', { class: 'muted small', text: 'Les membres du foyer apparaîtront ici.' }));
        const allAway = members.length > 0 && members.every(([mid]) => local.away.includes(mid));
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
      };

      const note = h('input', {
        class: 'input', value: local.note, placeholder: 'Note (restes, resto, invités…)', 'aria-label': 'Note',
        onchange: (e) => { local.note = e.target.value; save(); },
      });

      body.append(
        h('div', { class: 'field' }, h('span', { text: `${slot.id === 'midi' ? '🏢' : '🚪'} ${AWAY_LABEL[slot.id]}` }), awayBox, allAwayMsg),
        h('div', { class: 'row between center' }, h('span', { class: 'field-label', text: '👥 Nombre de personnes' }), serv),
        h('div', { class: 'field' }, h('span', { text: '🍽️ Au menu' }), dishesBox,
          h('button', {
            type: 'button', class: 'btn ghost', onclick: () => openRecipePicker({
              title: `${dayName} · ${slot.label}`,
              onPick: (rid) => { if (!local.dishes.includes(rid)) local.dishes.push(rid); if (!local.servings) { local.servings = def - local.away.length || 1; serv.setValue(local.servings); } save(); draw(); },
            }),
          }, '+ Ajouter une recette')),
        h('label', { class: 'field' }, h('span', { text: '📝 Note' }), note),
        h('div', { class: 'row gap end' },
          h('button', { type: 'button', class: 'btn danger-ghost', onclick: () => { clearSlot(id); close(); } }, 'Vider'),
          h('button', { type: 'button', class: 'btn primary', onclick: () => { if (note.value !== local.note) { local.note = note.value; save(); } close(); } }, 'Terminé')));
      draw();
      off = onChange(draw);
    },
  });
}
