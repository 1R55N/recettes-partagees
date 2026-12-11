// Onglet Recettes : liste filtrable, fiche, formulaire (avec photo), sélecteur pour le calendrier.
import { h, clear, openSheet, confirmDialog, toast, stepper, chip, processImage } from './ui.js';
import { state, onChange, toggleFav, saveRecipe, deleteRecipe, getPhoto, saveSlot, setWeek } from './store.js';
import { AISLES, UNITS, CATEGORIES, QUICK_EXTRAS } from './data.js';
import { normKey, scaledLabel, weekDays, SLOTS, slotId, parseIso, addDays, isoDate } from './logic.js';

const CAT_ICON = { Plat: '🍲', Entrée: '🥗', Soupe: '🥣', Dessert: '🍰' };
const filters = { q: '', fav: false, veg: false, quick: false, cat: null };
const dayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

export function recipeThumb(r, cls = 'thumb') {
  if (r?.thumb && /^data:image\/(jpeg|png|webp);base64,/.test(r.thumb)) {
    return h('img', { class: cls, src: r.thumb, alt: '', loading: 'lazy' });
  }
  return h('span', { class: `${cls} thumb-emoji`, 'aria-hidden': 'true', text: CAT_ICON[r?.category] || '🍽️' });
}

function recipeMeta(r) {
  return [r.time ? `⏱ ${r.time} min` : null, r.veg ? '🌱 Végé' : null, `👥 ${r.servings || 4}`].filter(Boolean).join(' · ');
}

function filtered(f) {
  const q = normKey(f.q);
  return [...state.recipes.entries()]
    .filter(([, r]) => (!f.fav || r.fav) && (!f.veg || r.veg) && (!f.quick || (r.time || 0) <= 30) && (!f.cat || r.category === f.cat))
    .filter(([, r]) => !q || normKey(r.name).includes(q) || (r.ingredients || []).some((i) => normKey(i.name).includes(q)))
    .sort((a, b) => a[1].name.localeCompare(b[1].name, 'fr'));
}

// Barre de recherche + puces de filtre ; appelle refresh() à chaque changement.
function filterBar(f, refresh) {
  const chips = h('div', { class: 'chips scroll-x' });
  const drawChips = () => clear(chips,
    chip('★ Favoris', { active: f.fav, onclick: () => { f.fav = !f.fav; drawChips(); refresh(); } }),
    chip('🌱 Végé', { active: f.veg, onclick: () => { f.veg = !f.veg; drawChips(); refresh(); } }),
    chip('⏱ ≤ 30 min', { active: f.quick, onclick: () => { f.quick = !f.quick; drawChips(); refresh(); } }),
    CATEGORIES.map((c) => chip(`${CAT_ICON[c]} ${c}`, { active: f.cat === c, onclick: () => { f.cat = f.cat === c ? null : c; drawChips(); refresh(); } })));
  drawChips();
  const search = h('input', {
    type: 'search', class: 'input search', placeholder: 'Rechercher une recette ou un ingrédient…', value: f.q,
    'aria-label': 'Rechercher', oninput: (e) => { f.q = e.target.value; refresh(); },
  });
  return h('div', { class: 'filter-bar' }, search, chips);
}

function recipeRow(id, r, onOpen) {
  return h('div', { class: 'recipe-item' },
    h('button', { type: 'button', class: 'recipe-main', onclick: () => onOpen(id) },
      recipeThumb(r),
      h('span', { class: 'recipe-text' },
        h('span', { class: 'recipe-name', text: r.name }),
        h('span', { class: 'muted small', text: recipeMeta(r) }))),
    h('button', {
      type: 'button', class: `star ${r.fav ? 'on' : ''}`, 'aria-label': r.fav ? 'Retirer des favoris' : 'Ajouter aux favoris',
      'aria-pressed': r.fav ? 'true' : 'false', onclick: () => toggleFav(id, !r.fav),
    }, r.fav ? '★' : '☆'));
}

// ---------- Vue principale ----------
let listEl;
export const recipesView = {
  mount(root) {
    listEl = h('div', { class: 'list' });
    clear(root,
      filterBar(filters, () => recipesView.update()),
      listEl,
      h('button', { type: 'button', class: 'fab', 'aria-label': 'Nouvelle recette', onclick: () => openRecipeEditor(null) }, '+'));
    recipesView.update();
  },
  update() {
    if (!listEl) return;
    const rows = filtered(filters);
    if (!state.loaded.has('recipes') && !rows.length) return clear(listEl, h('p', { class: 'empty', text: 'Chargement des recettes…' }));
    if (!rows.length) {
      return clear(listEl, h('div', { class: 'empty' },
        h('p', { text: state.recipes.size ? 'Aucune recette ne correspond.' : 'Aucune recette pour l\'instant.' }),
        h('button', { type: 'button', class: 'btn primary', onclick: () => openRecipeEditor(null) }, 'Ajouter une recette')));
    }
    clear(listEl, h('p', { class: 'muted small count', text: `${rows.length} recette${rows.length > 1 ? 's' : ''}` }),
      rows.map(([id, r]) => recipeRow(id, r, openRecipeDetail)));
  },
};

// ---------- Sélecteur (depuis le calendrier) ----------
export function openRecipePicker({ title = 'Choisir une recette', onPick }) {
  const f = { q: '', fav: false, veg: false, quick: false, cat: null };
  openSheet({
    title,
    className: 'sheet-tall',
    build(body, close) {
      const list = h('div', { class: 'list' });
      const refresh = () => clear(list, filtered(f).map(([id, r]) => h('button', {
        type: 'button', class: 'recipe-main picker-row', onclick: () => { onPick(id); close(); },
      }, recipeThumb(r), h('span', { class: 'recipe-text' }, h('span', { class: 'recipe-name', text: r.name }), h('span', { class: 'muted small', text: recipeMeta(r) })))));
      body.append(filterBar(f, refresh), list);
      refresh();
    },
  });
}

// ---------- Fiche recette ----------
export function openRecipeDetail(id) {
  const r = state.recipes.get(id);
  if (!r) return;
  openSheet({
    title: r.name,
    className: 'sheet-tall',
    build(body, close) {
      const photoBox = h('div', { class: 'photo-box' });
      if (r.hasPhoto) {
        photoBox.append(recipeThumb(r, 'photo'));
        getPhoto(id).then((data) => { if (data && /^data:image\//.test(data)) clear(photoBox, h('img', { class: 'photo', src: data, alt: r.name })); });
      }
      let servings = r.servings || 4;
      const ingList = h('ul', { class: 'ing-list' });
      const drawIngs = () => clear(ingList, (r.ingredients || []).map((ing) => h('li', {},
        h('span', { text: ing.name }), h('span', { class: 'muted', text: scaledLabel(ing, servings / (r.servings || 4)) }))));
      drawIngs();
      const favBtn = h('button', { type: 'button', class: 'btn ghost', onclick: () => { r.fav = !r.fav; toggleFav(id, r.fav); favBtn.textContent = r.fav ? '★ Favori' : '☆ Favori'; } }, r.fav ? '★ Favori' : '☆ Favori');
      body.append(
        photoBox,
        h('p', { class: 'muted', text: [r.category, recipeMeta(r)].filter(Boolean).join(' · ') }),
        h('div', { class: 'row gap wrap' },
          h('button', { type: 'button', class: 'btn primary', onclick: () => openPlanPicker(id) }, '🗓️ Planifier'),
          favBtn,
          h('button', { type: 'button', class: 'btn ghost', onclick: () => openRecipeEditor(id, close) }, '✏️ Modifier')),
        h('div', { class: 'section-head' }, h('h3', { text: 'Ingrédients' }),
          stepper(servings, { min: 1, max: 30, label: 'Nombre de personnes', onChange: (v) => { servings = v; drawIngs(); } })),
        ingList,
        ...((r.steps || []).length ? [h('h3', { text: 'Préparation' }), h('ol', { class: 'steps' }, r.steps.map((s) => h('li', { text: s })))] : []),
        h('button', {
          type: 'button', class: 'btn danger-ghost full', onclick: async () => {
            if (await confirmDialog({ title: 'Supprimer la recette ?', message: `« ${r.name} » sera supprimée pour tout le foyer.`, okLabel: 'Supprimer', danger: true })) {
              deleteRecipe(id); close(); toast('Recette supprimée');
            }
          },
        }, '🗑️ Supprimer la recette'));
    },
  });
}

// Choix du jour et du repas pour une recette.
function openPlanPicker(rid) {
  const r = state.recipes.get(rid);
  let off;
  openSheet({
    title: `Planifier : ${r.name}`,
    onClose: () => off?.(),
    build(body) {
      const content = h('div');
      const draw = () => {
        const days = weekDays(state.week);
        const m = parseIso(state.week);
        clear(content,
          h('div', { class: 'week-nav' },
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Semaine précédente', onclick: () => setWeek(isoDate(addDays(m, -7))) }, '‹'),
            h('strong', { text: `Semaine du ${dayFmt.format(m)}` }),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Semaine suivante', onclick: () => setWeek(isoDate(addDays(m, 7))) }, '›')),
          days.map((d) => h('div', { class: 'plan-row' },
            h('span', { class: 'plan-day', text: dayFmt.format(parseIso(d)) }),
            SLOTS.map((s) => {
              const sid = slotId(d, s.id);
              const slot = state.plan.get(sid);
              const has = (slot?.dishes || []).includes(rid);
              const busy = (slot?.dishes || []).length > 0;
              return h('button', {
                type: 'button', class: `slot-btn ${has ? 'on' : busy ? 'busy' : ''}`, 'aria-pressed': has ? 'true' : 'false',
                onclick: () => {
                  if (has) return;
                  // On garde tout ce qui est déjà prévu sur le créneau (absents, restes, note…).
                  const base = { dishes: [], away: [], note: '', ...slot };
                  const servings = base.servings || Math.max(1, (state.household?.defaultServings || 4) - base.away.length);
                  saveSlot(sid, { ...base, dishes: [...base.dishes, rid], servings });
                  toast(`Ajouté : ${dayFmt.format(parseIso(d))}, ${s.label.toLowerCase()}`);
                },
              }, has ? `✓ ${s.label}` : s.label);
            }))));
      };
      draw();
      off = onChange(draw);
      body.append(content, h('p', { class: 'muted small', text: 'Un créneau grisé contient déjà un plat : la recette s\'y ajoute.' }));
    },
  });
}

// ---------- Formulaire ----------
function knownAisles() {
  const m = new Map();
  for (const [name, aisle] of QUICK_EXTRAS) m.set(normKey(name), aisle);
  for (const r of state.recipes.values()) for (const i of r.ingredients || []) if (i.aisle) m.set(normKey(i.name), i.aisle);
  return m;
}

export function guessAisle(name, known = knownAisles()) {
  return known.get(normKey(name)) || null;
}

export function aisleSelect(value, onchange) {
  return h('select', { class: 'input', 'aria-label': 'Rayon', onchange: (e) => onchange?.(e.target.value) },
    AISLES.map((a) => h('option', { value: a.id, selected: a.id === value ? 'selected' : null }, `${a.icon} ${a.label}`)));
}

export function openRecipeEditor(id, onSaved) {
  const src = id ? state.recipes.get(id) : null;
  const data = src
    ? JSON.parse(JSON.stringify({ name: src.name, category: src.category || 'Plat', time: src.time || 30, servings: src.servings || 4, veg: !!src.veg, ingredients: src.ingredients || [], steps: src.steps || [] }))
    : { name: '', category: 'Plat', time: 30, servings: 4, veg: false, ingredients: [{ name: '', qty: '', unit: '', aisle: 'autre' }], steps: [] };
  let photo; // undefined : inchangée, null : supprimée, objet : nouvelle
  const known = knownAisles();

  openSheet({
    title: id ? 'Modifier la recette' : 'Nouvelle recette',
    className: 'sheet-tall',
    build(body, close) {
      const name = h('input', { class: 'input', value: data.name, placeholder: 'Ex. Gratin de courgettes', required: true, 'aria-label': 'Nom de la recette' });
      const category = h('select', { class: 'input', 'aria-label': 'Catégorie' }, CATEGORIES.map((c) => h('option', { value: c, selected: c === data.category ? 'selected' : null }, c)));
      const time = h('input', { class: 'input', type: 'number', inputmode: 'numeric', min: 1, max: 600, value: data.time, 'aria-label': 'Temps en minutes' });
      const veg = h('input', { type: 'checkbox', class: 'check', checked: data.veg, id: 'veg-box' });
      const servings = stepper(data.servings, { min: 1, max: 30, label: 'Nombre de personnes', onChange: (v) => { data.servings = v; } });

      // Photo
      const photoPreview = h('div', { class: 'photo-edit' });
      const fileInput = h('input', {
        type: 'file', accept: 'image/*', class: 'visually-hidden', id: 'photo-input',
        onchange: async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            clear(photoPreview, h('span', { class: 'muted', text: 'Préparation de la photo…' }));
            photo = await processImage(file);
            drawPhoto();
          } catch {
            toast('Impossible de lire cette image', { error: true });
            drawPhoto();
          }
        },
      });
      const drawPhoto = () => {
        const current = photo ? photo.thumb : photo === null ? null : src?.thumb;
        clear(photoPreview,
          current ? h('img', { class: 'thumb big', src: current, alt: '' }) : h('span', { class: 'thumb big thumb-emoji', text: '📷' }),
          h('div', { class: 'col gap-s' },
            h('label', { class: 'btn ghost', for: 'photo-input' }, current ? 'Changer la photo' : 'Ajouter une photo'),
            current ? h('button', { type: 'button', class: 'btn danger-ghost', onclick: () => { photo = src?.hasPhoto ? null : undefined; drawPhoto(); } }, 'Retirer') : null));
      };
      drawPhoto();

      // Ingrédients
      const ingBox = h('div', { class: 'ing-edit' });
      const drawIngs = () => clear(ingBox, data.ingredients.map((ing, idx) => {
        const aisleSel = aisleSelect(ing.aisle || 'autre', (v) => { ing.aisle = v; ing.aisleSet = true; });
        return h('div', { class: 'ing-row' },
          h('div', { class: 'row gap-s' },
            h('input', {
              class: 'input grow', value: ing.name, placeholder: 'Ingrédient', 'aria-label': 'Ingrédient',
              oninput: (e) => {
                ing.name = e.target.value;
                const g = guessAisle(ing.name, known);
                if (g && !ing.aisleSet) { ing.aisle = g; aisleSel.value = g; }
              },
            }),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Retirer l\'ingrédient', onclick: () => { data.ingredients.splice(idx, 1); drawIngs(); } }, '✕')),
          h('div', { class: 'row gap-s' },
            h('input', { class: 'input qty', value: ing.qty, inputmode: 'decimal', placeholder: 'Qté', 'aria-label': 'Quantité', oninput: (e) => { ing.qty = e.target.value; } }),
            h('select', { class: 'input unit', 'aria-label': 'Unité', onchange: (e) => { ing.unit = e.target.value; } },
              UNITS.map((u) => h('option', { value: u, selected: u === (ing.unit || '') ? 'selected' : null }, u || 'pièce(s)'))),
            aisleSel));
      }));
      drawIngs();

      const steps = h('textarea', { class: 'input', rows: 5, placeholder: 'Une étape par ligne', 'aria-label': 'Préparation' });
      steps.value = data.steps.join('\n');

      const form = h('form', {
        class: 'form',
        onsubmit: (e) => {
          e.preventDefault();
          const n = name.value.trim();
          if (!n) { name.focus(); toast('Donnez un nom à la recette', { error: true }); return; }
          const ingredients = data.ingredients
            .filter((i) => String(i.name || '').trim())
            .map((i) => ({ name: i.name.trim(), qty: parseFloat(String(i.qty).replace(',', '.')) || 0, unit: i.unit || '', aisle: i.aisle || 'autre' }));
          const payload = {
            name: n, category: category.value, time: parseInt(time.value, 10) || 0, servings: data.servings, veg: veg.checked,
            ingredients, steps: steps.value.split('\n').map((s) => s.trim()).filter(Boolean),
          };
          saveRecipe(id, payload, photo);
          toast('Recette enregistrée');
          close();
          onSaved?.();
        },
      },
      h('label', { class: 'field' }, h('span', { text: 'Nom' }), name),
      h('div', { class: 'row gap' },
        h('label', { class: 'field grow' }, h('span', { text: 'Catégorie' }), category),
        h('label', { class: 'field small-field' }, h('span', { text: 'Minutes' }), time)),
      h('div', { class: 'row gap between' },
        h('div', { class: 'field' }, h('span', { text: 'Pour' }), servings),
        h('label', { class: 'toggle', for: 'veg-box' }, veg, h('span', { text: '🌱 Végétarien' }))),
      h('div', { class: 'field' }, h('span', { text: 'Photo' }), photoPreview, fileInput),
      h('div', { class: 'field' }, h('span', { text: 'Ingrédients' }), ingBox,
        h('button', { type: 'button', class: 'btn ghost', onclick: () => { data.ingredients.push({ name: '', qty: '', unit: '', aisle: 'autre' }); drawIngs(); ingBox.lastChild?.querySelector('input')?.focus(); } }, '+ Ajouter un ingrédient')),
      h('label', { class: 'field' }, h('span', { text: 'Préparation' }), steps),
      h('button', { type: 'submit', class: 'btn primary full sticky-bottom' }, 'Enregistrer'));
      body.append(form);
    },
  });
}
