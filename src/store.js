// Couche de données : Firebase (authentification anonyme + Firestore temps réel, cache hors ligne).
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator,
  doc, collection, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot, query, where, writeBatch, serverTimestamp, runTransaction,
} from 'firebase/firestore';
import { SEED_RECIPES, DEFAULT_PANTRY } from './data.js';
import { SEED_RECIPES_V2, SEED_VERSION } from './recipes-more.js';
import { normKey, randomId, weekDays, parseIso, addDays, isoDate, memberGroups } from './logic.js';

export const EMU = new URLSearchParams(location.search).has('emu');
const LS_KEY = 'recettes.hid';

let auth;
let db;
let hid = null;
let unsubs = [];
let weekUnsubs = [];
const meta = new Map(); // listener -> { pending, fromCache }
let planRange = null; // [premier jour, dernier jour] chargés dans state.plan
let recipesSynced = false; // liste des recettes reçue du serveur (pas seulement du cache)
let upgradeTried = false;

export const state = {
  uid: null,
  hid: null,
  household: null,
  accessError: null,
  members: new Map(),
  recipes: new Map(),
  plan: new Map(),
  checks: new Map(), // clé d'ingrédient -> { by }
  extras: new Map(),
  pantry: new Map(),
  week: null,
  loaded: new Set(),
  pending: false,
  online: navigator.onLine,
};

const changeListeners = new Set();
let errorHandler = (e) => console.error(e);
let noticeHandler = () => {};
export const onChange = (fn) => { changeListeners.add(fn); return () => changeListeners.delete(fn); };
export const onError = (fn) => { errorHandler = fn; };
export const onNotice = (fn) => { noticeHandler = fn; };

let scheduled = false;
function emit() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    state.pending = [...meta.values()].some((m) => m.pending);
    changeListeners.forEach((f) => f());
  }, 16);
}
window.addEventListener('online', () => { state.online = true; emit(); });
window.addEventListener('offline', () => { state.online = false; emit(); });

function withTimeout(p, ms = 15000) {
  return Promise.race([
    p,
    new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'timeout' })), ms)),
  ]);
}

// Écriture « optimiste » : appliquée tout de suite en local, envoyée au serveur dès que possible.
function write(p) {
  p.catch((err) => errorHandler(err));
}

const safeId = (s) => normKey(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || randomId(8);
const ref = (...path) => doc(db, 'households', hid, ...path);
const col = (name) => collection(db, 'households', hid, name);
const toMap = (snap) => new Map(snap.docs.map((d) => [d.id, d.data()]));
// Recettes de départ : identifiant fixe dérivé du nom, pour ne jamais les créer en double.
const seedId = (name) => `seed-${safeId(name)}`;
const seedDoc = (r) => ({ ...r, fav: false, hasPhoto: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });

export async function initFirebase() {
  const config = EMU
    ? { apiKey: 'demo-key', authDomain: 'demo-recettes.firebaseapp.com', projectId: 'demo-recettes', appId: 'demo-app' }
    : window.FIREBASE_CONFIG;
  if (!config || !config.projectId || String(config.apiKey || '').startsWith('A_REMPLIR')) {
    throw Object.assign(new Error('Configuration Firebase manquante'), { code: 'no-config' });
  }
  const app = initializeApp(config);
  auth = getAuth(app);
  if (EMU) connectAuthEmulator(auth, `http://${location.hostname}:9099`, { disableWarnings: true });
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (EMU) connectFirestoreEmulator(db, location.hostname, 8080);
  await auth.authStateReady();
  if (!auth.currentUser) await withTimeout(signInAnonymously(auth), 20000);
  state.uid = auth.currentUser.uid;
}

export const storedHousehold = () => localStorage.getItem(LS_KEY);

// Accepte un code seul ou un lien d'invitation complet.
export function extractCode(input) {
  const s = String(input || '').trim();
  const m = s.match(/join=([A-Za-z0-9]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9]{12,40}$/.test(s) ? s : null;
}

export function inviteLink() {
  return `${location.origin}${location.pathname}#join=${hid}`;
}

export async function createHousehold({ name, myName, servings }) {
  const id = randomId(20);
  hid = id;
  await withTimeout(setDoc(ref(), { name, defaultServings: servings, seedVersion: SEED_VERSION, createdBy: state.uid, createdAt: serverTimestamp() }));
  await withTimeout(setDoc(ref('members', state.uid), { name: myName, joinedAt: serverTimestamp() }));
  const batch = writeBatch(db);
  for (const r of [...SEED_RECIPES, ...SEED_RECIPES_V2]) batch.set(ref('recipes', seedId(r.name)), seedDoc(r));
  for (const n of DEFAULT_PANTRY) batch.set(ref('pantry', safeId(n)), { name: n });
  await withTimeout(batch.commit(), 30000);
  openHousehold(id);
}

export async function joinHousehold(code, myName) {
  const id = extractCode(code);
  if (!id) throw Object.assign(new Error('Code invalide'), { code: 'bad-code' });
  hid = id;
  try {
    await withTimeout(setDoc(ref('members', state.uid), { name: myName, joinedAt: serverTimestamp() }, { merge: true }));
  } catch (err) {
    hid = null;
    if (err.code === 'permission-denied') throw Object.assign(new Error('Ce foyer n\'existe pas'), { code: 'bad-code' });
    throw err;
  }
  openHousehold(id);
}

export function openHousehold(id) {
  closeHousehold();
  hid = id;
  state.hid = id;
  state.accessError = null;
  localStorage.setItem(LS_KEY, id);
  const listen = (key, target, onData) => {
    const unsub = onSnapshot(target, { includeMetadataChanges: true }, (snap) => {
      meta.set(key, { pending: snap.metadata.hasPendingWrites, fromCache: snap.metadata.fromCache });
      onData(snap);
      if (!snap.metadata.fromCache || snap.size || (snap.exists && snap.exists())) state.loaded.add(key);
      emit();
    }, (err) => {
      if (err.code === 'permission-denied') state.accessError = err;
      errorHandler(err);
      emit();
    });
    unsubs.push(unsub);
  };
  listen('household', ref(), (s) => { state.household = s.exists() ? s.data() : null; maybeUpgradeSeeds(); });
  listen('members', col('members'), (s) => { state.members = toMap(s); });
  listen('recipes', col('recipes'), (s) => {
    state.recipes = toMap(s);
    if (!s.metadata.fromCache) recipesSynced = true;
    maybeUpgradeSeeds();
  });
  listen('extras', col('extras'), (s) => { state.extras = toMap(s); });
  listen('pantry', col('pantry'), (s) => { state.pantry = toMap(s); });
  if (state.week) {
    const w = state.week;
    state.week = null;
    setWeek(w);
  }
  emit();
}

function closeHousehold() {
  unsubs.forEach((u) => u());
  weekUnsubs.forEach((u) => u());
  unsubs = [];
  weekUnsubs = [];
  meta.clear();
  planRange = null;
  recipesSynced = false;
  upgradeTried = false;
  state.loaded = new Set();
  Object.assign(state, { household: null, members: new Map(), recipes: new Map(), plan: new Map(), checks: new Map(), extras: new Map(), pantry: new Map() });
}

// Foyers créés avant l'ajout d'une série de recettes : on ajoute celles qui manquent, une seule fois.
// La transaction relit le foyer côté serveur : si deux membres ouvrent l'appli en même temps, un seul ajoute.
async function maybeUpgradeSeeds() {
  if (upgradeTried || !recipesSynced || !state.household || !hid) return;
  if ((state.household.seedVersion || 1) >= SEED_VERSION) return;
  upgradeTried = true;
  const forHid = hid;
  const householdRef = ref();
  const existing = new Set([...state.recipes.values()].map((r) => normKey(r.name)));
  const toAdd = SEED_RECIPES_V2.filter((r) => !existing.has(normKey(r.name)) && !state.recipes.has(seedId(r.name)));
  try {
    const added = await runTransaction(db, async (tx) => {
      const snap = await tx.get(householdRef);
      if (!snap.exists() || (snap.data().seedVersion || 1) >= SEED_VERSION) return 0;
      for (const r of toAdd) tx.set(doc(db, 'households', forHid, 'recipes', seedId(r.name)), seedDoc(r));
      tx.update(householdRef, { seedVersion: SEED_VERSION });
      return toAdd.length;
    });
    if (added && hid === forHid) noticeHandler(added > 1 ? `📖 ${added} nouvelles recettes ajoutées au carnet` : '📖 Une nouvelle recette ajoutée au carnet');
  } catch (err) {
    console.warn('Ajout des nouvelles recettes reporté', err); // réessayé à la prochaine ouverture
  }
}

export function leaveHousehold() {
  if (hid && state.uid) write(deleteDoc(ref('members', state.uid)));
  closeHousehold();
  localStorage.removeItem(LS_KEY);
  hid = null;
  state.hid = null;
  emit();
}

export function setWeek(mondayIso) {
  if (state.week === mondayIso) return;
  state.week = mondayIso;
  if (!hid) return;
  weekUnsubs.forEach((u) => u());
  weekUnsubs = [];
  state.plan = new Map();
  state.checks = new Map();
  const days = weekDays(mondayIso);
  // On charge aussi la semaine d'avant et celle d'après : des restes peuvent passer d'une semaine à l'autre.
  planRange = [isoDate(addDays(parseIso(days[0]), -7)), isoDate(addDays(parseIso(days[6]), 7))];
  const sub = (key, q, onData) => {
    weekUnsubs.push(onSnapshot(q, { includeMetadataChanges: true }, (snap) => {
      meta.set(key, { pending: snap.metadata.hasPendingWrites, fromCache: snap.metadata.fromCache });
      onData(snap);
      emit();
    }, (err) => { errorHandler(err); emit(); }));
  };
  sub('plan', query(col('plan'), where('date', '>=', planRange[0]), where('date', '<=', planRange[1])), (s) => { state.plan = toMap(s); });
  sub('checks', query(col('checks'), where('week', '==', mondayIso)), (s) => {
    state.checks = new Map(s.docs.map((d) => [d.data().key, d.data()]));
  });
  emit();
}

// ---- Foyer et membres ----
export const updateHousehold = (data) => write(updateDoc(ref(), data));
export const memberName = (id) => state.members.get(id)?.name || 'Quelqu\'un';
export const myGroup = () => memberGroups(state.members).find((g) => g.ids.includes(state.uid));
// Renommer : on renomme aussi mes autres appareils, pour qu'ils restent regroupés avec moi.
export function updateMyName(name) {
  const batch = writeBatch(db);
  for (const id of new Set([state.uid, ...(myGroup()?.ids || [])])) batch.set(ref('members', id), { name }, { merge: true });
  write(batch.commit());
}

// ---- Calendrier ----
export function saveSlot(id, data) {
  write(setDoc(ref('plan', id), { ...data, date: id.slice(0, 10), by: state.uid, updatedAt: serverTimestamp() }));
}
export const clearSlot = (id) => write(deleteDoc(ref('plan', id)));

const inPlanRange = (id) => !!planRange && id.slice(0, 10) >= planRange[0] && id.slice(0, 10) <= planRange[1];

// Place les restes d'un repas (entry = { from: créneau d'origine, dishes }) sur un autre créneau,
// sans toucher à ce qui y est déjà prévu.
export async function addLeftoversTo(targetId, entry, defaultServings) {
  let base = state.plan.get(targetId);
  if (!base && !inPlanRange(targetId)) {
    try {
      const snap = await getDoc(ref('plan', targetId));
      base = snap.exists() ? snap.data() : null;
    } catch {
      base = null;
    }
  }
  base = base || {};
  const leftovers = [...(base.leftovers || []).filter((l) => l.from !== entry.from), entry];
  saveSlot(targetId, {
    dishes: [], away: [], note: '', ...base,
    servings: base.servings ?? defaultServings,
    leftovers,
  });
}

// ---- Liste de courses générée : cases cochées par semaine ----
export function setChecked(key, checked) {
  const id = `${state.week}__${safeId(key.replace('|', ' '))}`;
  if (checked) write(setDoc(ref('checks', id), { week: state.week, key, by: state.uid }));
  else write(deleteDoc(ref('checks', id)));
}

// ---- Divers ----
export function addExtra({ name, aisle, qty = '' }) {
  write(setDoc(doc(col('extras')), { name, aisle, qty, checked: false, by: state.uid, createdAt: serverTimestamp() }));
}
export const updateExtra = (id, data) => write(updateDoc(ref('extras', id), data));
export const deleteExtra = (id) => write(deleteDoc(ref('extras', id)));
export function clearCheckedExtras() {
  const batch = writeBatch(db);
  for (const [id, e] of state.extras) if (e.checked) batch.delete(ref('extras', id));
  write(batch.commit());
}

// ---- Placard ----
export const addPantry = (name) => write(setDoc(ref('pantry', safeId(name)), { name }));
export const removePantry = (id) => write(deleteDoc(ref('pantry', id)));
export const pantryKeys = () => new Set([...state.pantry.values()].map((p) => normKey(p.name)));

// ---- Recettes ----
// Recettes de départ absentes du carnet (jamais reçues, ou supprimées).
export function missingSeeds() {
  if (!recipesSynced) return []; // on attend la liste à jour du serveur
  const names = new Set([...state.recipes.values()].map((r) => normKey(r.name)));
  return [...SEED_RECIPES, ...SEED_RECIPES_V2].filter((r) => !names.has(normKey(r.name)) && !state.recipes.has(seedId(r.name)));
}
export function addMissingSeeds() {
  const list = missingSeeds();
  const batch = writeBatch(db);
  for (const r of list) batch.set(ref('recipes', seedId(r.name)), seedDoc(r));
  if ((state.household?.seedVersion || 1) < SEED_VERSION) batch.update(ref(), { seedVersion: SEED_VERSION });
  write(batch.commit());
  return list.length;
}

const photoCache = new Map();
export function getPhoto(id) {
  if (!photoCache.has(id)) {
    photoCache.set(id, getDoc(ref('photos', id)).then((s) => (s.exists() ? s.data().data : null)).catch(() => null));
  }
  return photoCache.get(id);
}

export function saveRecipe(id, data, photo) {
  const r = id ? ref('recipes', id) : doc(col('recipes'));
  const payload = { ...data, updatedAt: serverTimestamp() };
  if (!id) Object.assign(payload, { fav: false, createdAt: serverTimestamp(), by: state.uid });
  if (photo === null) {
    Object.assign(payload, { hasPhoto: false, thumb: null });
    write(deleteDoc(ref('photos', r.id)));
    photoCache.delete(r.id);
  } else if (photo) {
    Object.assign(payload, { hasPhoto: true, thumb: photo.thumb });
    write(setDoc(ref('photos', r.id), { data: photo.full }));
    photoCache.set(r.id, Promise.resolve(photo.full));
  }
  write(setDoc(r, payload, { merge: true }));
  return r.id;
}
export const toggleFav = (id, fav) => write(updateDoc(ref('recipes', id), { fav }));
export function deleteRecipe(id) {
  write(deleteDoc(ref('recipes', id)));
  write(deleteDoc(ref('photos', id)));
}
