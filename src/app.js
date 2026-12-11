// Point d'entrée : démarrage, accueil (créer / rejoindre un foyer), navigation, réglages.
import { h, clear, openSheet, confirmDialog, toast, stepper, chip } from './ui.js';
import {
  state, EMU, onChange, onError, onNotice, initFirebase, storedHousehold, extractCode, createHousehold, joinHousehold, openHousehold,
  leaveHousehold, inviteLink, setWeek, updateHousehold, updateMyName, addPantry, removePantry,
} from './store.js';
import { isoDate, mondayOf } from './logic.js';
import { weekView } from './view-week.js';
import { recipesView } from './view-recipes.js';
import { shoppingView, remainingCount } from './view-shopping.js';

const app = document.getElementById('app');
const TABS = [
  { id: 'semaine', label: 'Semaine', icon: '🗓️', view: weekView },
  { id: 'recettes', label: 'Recettes', icon: '📖', view: recipesView },
  { id: 'courses', label: 'Courses', icon: '🛒', view: shoppingView },
  { id: 'reglages', label: 'Réglages', icon: '⚙️', view: null },
];
let tab = sessionStorage.getItem('recettes.tab') || 'semaine';
let shell = null; // { main, title, sync, nav }
let installPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });

onError((err) => {
  console.error(err);
  if (err?.code === 'permission-denied') return; // géré par l'écran d'accès
  if (err?.code === 'resource-exhausted') toast('Quota Firebase dépassé pour aujourd\'hui', { error: true });
  else if (err?.code !== 'unavailable') toast('Erreur de synchronisation', { error: true });
});
onNotice((msg) => toast(msg));

// ---------- Démarrage ----------
async function boot() {
  setWeek(isoDate(mondayOf(new Date())));
  screenMessage('⏳', 'Connexion…');
  try {
    await initFirebase();
  } catch (err) {
    if (err.code === 'no-config') return screenNoConfig();
    return screenMessage('📡', 'Impossible de se connecter. Vérifiez votre connexion internet puis rouvrez l\'application.', true);
  }
  onChange(render);
  const joinCode = extractCode(location.hash);
  if (joinCode) {
    history.replaceState(null, '', location.pathname + location.search);
    if (joinCode === storedHousehold()) openHousehold(joinCode);
    else return screenJoin(joinCode);
  } else if (storedHousehold()) {
    openHousehold(storedHousehold());
  } else {
    return screenWelcome();
  }
  render();
}

// ---------- Écrans d'accueil ----------
function screenMessage(icon, text, retry = false) {
  shell = null;
  clear(app, h('div', { class: 'screen center' },
    h('div', { class: 'big-icon', 'aria-hidden': 'true', text: icon }),
    h('p', { text }),
    retry ? h('button', { type: 'button', class: 'btn primary', onclick: () => location.reload() }, 'Réessayer') : null));
}

function screenNoConfig() {
  shell = null;
  clear(app, h('div', { class: 'screen' },
    h('div', { class: 'big-icon', 'aria-hidden': 'true', text: '🔧' }),
    h('h1', { text: 'Configuration Firebase manquante' }),
    h('p', { text: 'Le fichier config.js ne contient pas encore la configuration de votre projet Firebase. Suivez le guide d\'installation (étape « Configuration ») puis rechargez la page.' })));
}

function screenWelcome() {
  shell = null;
  clear(app, h('div', { class: 'screen' },
    h('div', { class: 'hero' },
      h('div', { class: 'big-icon', 'aria-hidden': 'true', text: '🥕' }),
      h('h1', { text: 'Recettes & courses' }),
      h('p', { class: 'muted', text: 'Planifiez les repas de la semaine et partagez la liste de courses avec toute la maison, en temps réel.' })),
    h('div', { class: 'col gap' },
      h('button', { type: 'button', class: 'btn primary big', onclick: screenCreate }, 'Créer notre foyer'),
      h('button', { type: 'button', class: 'btn ghost big', onclick: () => screenJoin('') }, 'Rejoindre un foyer existant'))));
}

function errorText(err) {
  if (err?.code === 'timeout' || err?.code === 'unavailable') return 'Pas de connexion internet. Réessayez quand vous êtes connecté.';
  if (err?.code === 'bad-code') return 'Ce code ne correspond à aucun foyer. Vérifiez le lien d\'invitation.';
  return `Une erreur est survenue (${err?.code || err?.message || 'inconnue'}).`;
}

function screenCreate() {
  shell = null;
  let servings = 4;
  const name = h('input', { class: 'input', placeholder: 'Ex. La famille Martin', required: true, 'aria-label': 'Nom du foyer' });
  const me = h('input', { class: 'input', placeholder: 'Ex. Camille', required: true, autocomplete: 'given-name', 'aria-label': 'Votre prénom' });
  const err = h('p', { class: 'error', role: 'alert' });
  const submit = h('button', { type: 'submit', class: 'btn primary big' }, 'Créer le foyer');
  clear(app, h('div', { class: 'screen' },
    h('button', { type: 'button', class: 'link back', onclick: screenWelcome }, '‹ Retour'),
    h('h1', { text: 'Créer notre foyer' }),
    h('form', {
      class: 'form',
      onsubmit: async (e) => {
        e.preventDefault();
        if (!name.value.trim() || !me.value.trim()) return;
        submit.disabled = true; submit.textContent = 'Création…'; err.textContent = '';
        try {
          await createHousehold({ name: name.value.trim(), myName: me.value.trim(), servings });
          tab = 'semaine';
          render();
          openInviteSheet(true);
        } catch (x) {
          err.textContent = errorText(x);
          submit.disabled = false; submit.textContent = 'Créer le foyer';
        }
      },
    },
    h('label', { class: 'field' }, h('span', { text: 'Nom du foyer' }), name),
    h('label', { class: 'field' }, h('span', { text: 'Votre prénom' }), me),
    h('div', { class: 'field' }, h('span', { text: 'Nombre de personnes habituel aux repas' }), stepper(servings, { min: 1, max: 20, label: 'Nombre de personnes', onChange: (v) => { servings = v; } })),
    h('p', { class: 'muted small', text: 'Une trentaine de recettes simples seront ajoutées pour démarrer ; vous pourrez les modifier.' }),
    err, submit)));
  name.focus();
}

function screenJoin(code) {
  shell = null;
  const codeInput = h('input', { class: 'input', value: code, placeholder: 'Collez le lien ou le code reçu', required: true, 'aria-label': 'Code du foyer' });
  const me = h('input', { class: 'input', placeholder: 'Ex. Camille', required: true, autocomplete: 'given-name', 'aria-label': 'Votre prénom' });
  const err = h('p', { class: 'error', role: 'alert' });
  const submit = h('button', { type: 'submit', class: 'btn primary big' }, 'Rejoindre');
  clear(app, h('div', { class: 'screen' },
    h('button', { type: 'button', class: 'link back', onclick: screenWelcome }, '‹ Retour'),
    h('h1', { text: code ? 'Vous êtes invité !' : 'Rejoindre un foyer' }),
    h('p', { class: 'muted', text: code ? 'Indiquez votre prénom pour rejoindre le foyer et partager le calendrier et les courses.' : 'Collez le lien d\'invitation ou le code envoyé par un membre du foyer.' }),
    h('form', {
      class: 'form',
      onsubmit: async (e) => {
        e.preventDefault();
        if (!me.value.trim() || !codeInput.value.trim()) return;
        submit.disabled = true; submit.textContent = 'Connexion…'; err.textContent = '';
        try {
          await joinHousehold(codeInput.value, me.value.trim());
          tab = 'semaine';
          render();
          toast('Bienvenue dans le foyer !');
        } catch (x) {
          err.textContent = errorText(x);
          submit.disabled = false; submit.textContent = 'Rejoindre';
        }
      },
    },
    code ? null : h('label', { class: 'field' }, h('span', { text: 'Lien ou code' }), codeInput),
    h('label', { class: 'field' }, h('span', { text: 'Votre prénom' }), me),
    err, submit)));
  (code ? me : codeInput).focus();
}

// ---------- Application ----------
function buildShell() {
  const title = h('h1', { class: 'app-title' });
  const sub = h('span', { class: 'muted small household-name' });
  const sync = h('span', { class: 'sync', role: 'status' });
  const main = h('main', { class: 'main', id: 'main' });
  const nav = h('nav', { class: 'tabbar', 'aria-label': 'Navigation' });
  clear(app,
    h('header', { class: 'topbar' }, h('div', { class: 'col' }, title, sub), sync),
    main, nav);
  shell = { title, sub, sync, main, nav, mounted: null };
}

function navigate(id) {
  tab = id;
  sessionStorage.setItem('recettes.tab', id);
  window.scrollTo(0, 0);
  render();
}

function render() {
  if (!state.hid) {
    if (shell) screenWelcome();
    return;
  }
  if (state.accessError && !state.household) return screenAccess();
  if (!state.household && !state.loaded.has('household')) {
    if (shell) return;
    return screenMessage('⏳', 'Chargement du foyer…');
  }
  if (state.loaded.has('household') && !state.household) return screenAccess();
  if (!shell) buildShell();
  const t = TABS.find((x) => x.id === tab) || TABS[0];
  shell.title.textContent = t.label;
  shell.sub.textContent = state.household?.name || '';
  const offline = !state.online;
  shell.sync.className = `sync ${offline ? 'off' : state.pending ? 'pending' : 'ok'}`;
  shell.sync.textContent = offline ? 'Hors ligne' : state.pending ? 'Envoi…' : 'Synchronisé';
  shell.sync.title = offline ? 'Les modifications seront envoyées au retour du réseau' : '';
  const remaining = remainingCount();
  clear(shell.nav, TABS.map((x) => h('button', {
    type: 'button', class: `tab ${x.id === tab ? 'active' : ''}`, 'aria-current': x.id === tab ? 'page' : null, onclick: () => navigate(x.id),
  }, h('span', { class: 'tab-icon', 'aria-hidden': 'true', text: x.icon }), h('span', { text: x.label }),
  x.id === 'courses' && remaining ? h('span', { class: 'tab-badge', 'aria-label': `${remaining} articles restants`, text: String(remaining) }) : null)));
  if (shell.mounted !== tab) {
    shell.mounted = tab;
    clear(shell.main);
    if (t.view) t.view.mount(shell.main, navigate);
    else settingsView.mount(shell.main);
  } else if (t.view) t.view.update();
  else settingsView.update();
}

function screenAccess() {
  shell = null;
  clear(app, h('div', { class: 'screen center' },
    h('div', { class: 'big-icon', 'aria-hidden': 'true', text: '🔒' }),
    h('h1', { text: 'Foyer inaccessible' }),
    h('p', { class: 'muted', text: 'Ce foyer n\'existe plus ou vous n\'en faites plus partie.' }),
    h('button', { type: 'button', class: 'btn primary', onclick: () => { leaveHousehold(); screenWelcome(); } }, 'Créer ou rejoindre un foyer')));
}

// ---------- Invitation ----------
function openInviteSheet(first = false) {
  const link = inviteLink();
  openSheet({
    title: first ? 'Foyer créé 🎉' : 'Inviter quelqu\'un',
    build(body) {
      body.append(
        h('p', { text: 'Envoyez ce lien aux membres du foyer : en l\'ouvrant sur leur téléphone, ils indiquent leur prénom et voient tout en temps réel.' }),
        h('div', { class: 'invite-box' }, h('code', { text: link })),
        h('div', { class: 'row gap wrap' },
          navigator.share ? h('button', {
            type: 'button', class: 'btn primary', onclick: () => navigator.share({ title: 'Recettes & courses', text: `Rejoins notre foyer « ${state.household?.name || ''} »`, url: link }).catch(() => {}),
          }, '📤 Partager') : null,
          h('button', { type: 'button', class: 'btn ghost', onclick: () => copy(link, 'Lien copié') }, '📋 Copier le lien')),
        h('p', { class: 'muted small', text: `Code du foyer (si l'app est installée sur l'écran d'accueil) : ${state.hid}` }),
        h('p', { class: 'muted small', text: '⚠️ Toute personne qui a ce lien peut accéder au foyer : ne le partagez qu\'avec vos proches.' }));
    },
  });
}

function copy(text, msg) {
  (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => toast(msg)).catch(() => {
    const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } });
    ta.value = text; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); toast(msg); } catch { toast('Copie impossible', { error: true }); }
    ta.remove();
  });
}

// ---------- Réglages ----------
const settingsView = {
  els: null,
  mount(root) {
    const hh = state.household || {};
    const me = state.members.get(state.uid);
    const houseName = h('input', { class: 'input', value: hh.name || '', 'aria-label': 'Nom du foyer', onchange: (e) => e.target.value.trim() && updateHousehold({ name: e.target.value.trim() }) });
    const myName = h('input', { class: 'input', value: me?.name || '', 'aria-label': 'Mon prénom', onchange: (e) => e.target.value.trim() && updateMyName(e.target.value.trim()) });
    const serv = stepper(hh.defaultServings || 4, { min: 1, max: 20, label: 'Personnes par défaut', onChange: (v) => updateHousehold({ defaultServings: v }) });
    const members = h('div', { class: 'chips wrap' });
    const pantry = h('div', { class: 'chips wrap' });
    const pantryInput = h('input', { class: 'input grow', placeholder: 'Ex. riz, farine, sucre…', 'aria-label': 'Ajouter au placard' });
    const install = h('div', { class: 'col gap-s' });
    this.els = { houseName, myName, serv, members, pantry, install };
    clear(root,
      h('section', { class: 'card' },
        h('h2', { text: '🏠 Foyer' }),
        h('label', { class: 'field' }, h('span', { text: 'Nom du foyer' }), houseName),
        h('label', { class: 'field' }, h('span', { text: 'Mon prénom' }), myName),
        h('div', { class: 'row between center gap' }, h('span', { class: 'field-label', text: '👥 Personnes par défaut à chaque repas' }), serv)),
      h('section', { class: 'card' },
        h('h2', { text: '👪 Membres' }),
        members,
        h('button', { type: 'button', class: 'btn primary', onclick: () => openInviteSheet() }, '➕ Inviter quelqu\'un')),
      h('section', { class: 'card' },
        h('h2', { text: '🧂 Placard « toujours à la maison »' }),
        h('p', { class: 'muted small', text: 'Ces ingrédients ne sont jamais ajoutés à la liste de courses.' }),
        pantry,
        h('form', { class: 'row gap-s', onsubmit: (e) => { e.preventDefault(); const v = pantryInput.value.trim(); if (v) { addPantry(v.charAt(0).toUpperCase() + v.slice(1)); pantryInput.value = ''; } } },
          pantryInput, h('button', { type: 'submit', class: 'btn ghost' }, 'Ajouter'))),
      h('section', { class: 'card' },
        h('h2', { text: '📲 Installer l\'application' }),
        install),
      h('section', { class: 'card' },
        h('h2', { text: 'ℹ️ À propos' }),
        h('p', { class: 'muted small', text: 'Les données sont partagées en temps réel entre les membres du foyer. Sans réseau, l\'app continue de fonctionner et envoie les modifications au retour de la connexion.' }),
        EMU ? h('p', { class: 'muted small', text: 'Mode test (émulateur).' }) : null,
        h('button', {
          type: 'button', class: 'btn danger-ghost', onclick: async () => {
            if (await confirmDialog({ title: 'Quitter le foyer ?', message: 'Vous ne verrez plus le calendrier ni les listes sur ce téléphone. Vous pourrez revenir avec le lien d\'invitation.', okLabel: 'Quitter', danger: true })) {
              leaveHousehold();
              screenWelcome();
            }
          },
        }, 'Quitter ce foyer')));
    this.update();
  },
  update() {
    const { houseName, myName, serv, members, pantry, install } = this.els;
    const hh = state.household || {};
    if (document.activeElement !== houseName) houseName.value = hh.name || '';
    const me = state.members.get(state.uid);
    if (document.activeElement !== myName) myName.value = me?.name || '';
    serv.setValue(hh.defaultServings || 4);
    clear(members, [...state.members.entries()]
      .sort((a, b) => a[1].name.localeCompare(b[1].name, 'fr'))
      .map(([id, m]) => h('span', { class: `chip static ${id === state.uid ? 'active' : ''}`, text: `${m.name}${id === state.uid ? ' (moi)' : ''}` })));
    clear(pantry, [...state.pantry.entries()]
      .sort((a, b) => a[1].name.localeCompare(b[1].name, 'fr'))
      .map(([id, p]) => chip(`${p.name} ✕`, { onclick: () => removePantry(id), className: 'removable' })));
    if (!state.pantry.size) pantry.append(h('span', { class: 'muted small', text: 'Placard vide.' }));
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    clear(install,
      standalone ? h('p', { class: 'muted small', text: '✅ L\'application est installée sur ce téléphone.' }) : null,
      !standalone && installPrompt ? h('button', {
        type: 'button', class: 'btn primary', onclick: async () => { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; settingsView.update(); },
      }, 'Installer sur l\'écran d\'accueil') : null,
      !standalone && !installPrompt ? h('p', {
        class: 'muted small',
        text: ios
          ? 'Sur iPhone : touchez le bouton Partager de Safari, puis « Sur l\'écran d\'accueil ». À la première ouverture, rejoignez le foyer avec le code ci-dessous.'
          : 'Sur Android : menu ⋮ de Chrome, puis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».',
      }) : null,
      !standalone ? h('div', { class: 'row gap-s center' },
        h('span', { class: 'muted small', text: `Code du foyer : ${state.hid}` }),
        h('button', { type: 'button', class: 'link', onclick: () => copy(state.hid, 'Code copié') }, 'Copier')) : null);
  },
};

if ('serviceWorker' in navigator && !EMU && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

boot();
