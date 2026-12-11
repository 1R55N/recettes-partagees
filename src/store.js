// Couche de données : Firebase (authentification anonyme + Firestore temps réel, cache hors ligne).
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator,
  doc, collection, setDoc, getDoc, updateDoc, deleteDoc, onSnapshot, query, where, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import { SEED_RECIPES, DEFAULT_PANTRY } from './data.js';
import { normKey, randomId, weekDays } from './logic.js';

export const EMU = new URLSearchParams(location.search).has('emu');
const LS_KEY = 'recettes.hid';

let auth;
let db;
let hid = null;
let unsubs = [];
let weekUnsubs = [];
const meta = new Map(); // listener -> { pending, fromCache }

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
export const onChange = (fn) => { changeListeners.add(fn); return () => changeListeners.delete(fn); };
export const onError = (fn) => { errorHandler = fn; };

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
  await withTimeout(setDoc(ref(), { name, defaultServings: servings, createdBy: state.uid, createdAt: serverTimestamp() }));
  await withTimeout(setDoc(ref('members', state.uid), { name: myName, joinedAt: serverTimestamp() }));
  const batch = writeBatch(db);
  for (const r of SEED_RECIPES) {
    batch.set(doc(col('recipes')), { ...r, fav: false, hasPhoto: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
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
  listen('household', ref(), (s) => { state.household = s.exists() ? s.data() : null; });
  listen('members', col('members'), (s) => { state.members = toMap(s); });
  listen('recipes', col('recipes'), (s) => { state.recipes = toMap(s); });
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
  state.loaded = new Set();
  Object.assign(state, { household: null, members: new Map(), recipes: new Map(), plan: new Map(), checks: new Map(), extras: new Map(), pantry: new Map() });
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
  const sub = (key, q, onData) => {
    weekUnsubs.push(onSnapshot(q, { includeMetadataChanges: true }, (snap) => {
      meta.set(key, { pending: snap.metadata.hasPendingWrites, fromCache: snap.metadata.fromCache });
      onData(snap);
      emit();
    }, (err) => { errorHandler(err); emit(); }));
  };
  sub('plan', query(col('plan'), where('date', '>=', days[0]), where('date', '<=', days[6])), (s) => { state.plan = toMap(s); });
  sub('checks', query(col('checks'), where('week', '==', mondayIso)), (s) => {
    state.checks = new Map(s.docs.map((d) => [d.data().key, d.data()]));
  });
  emit();
}

// ---- Foyer et membres ----
export const updateHousehold = (data) => write(updateDoc(ref(), data));
export const updateMyName = (name) => write(setDoc(ref('members', state.uid), { name }, { merge: true }));
export const memberName = (id) => state.members.get(id)?.name || 'Quelqu\'un';

// ---- Calendrier ----
export function saveSlot(id, data) {
  write(setDoc(ref('plan', id), { ...data, date: id.slice(0, 10), by: state.uid, updatedAt: serverTimestamp() }));
}
export const clearSlot = (id) => write(deleteDoc(ref('plan', id)));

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
