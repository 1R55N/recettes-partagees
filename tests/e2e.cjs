// Test de bout en bout : deux téléphones sur l'émulateur Firebase.
// Prérequis : `npm run emulators` et `npm run serve` dans deux terminaux, puis `npm run test:e2e`.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const os = require('os');

const BASE = 'http://127.0.0.1:5173/?emu';
const SHOTS = path.join(__dirname, '..', 'captures');
const PHOTO = path.join(os.tmpdir(), 'recettes-photo-test.jpg');
fs.mkdirSync(SHOTS, { recursive: true });
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'fr-FR' };
const results = [];
const ok = (name, detail = '') => { results.push(['OK  ', name, detail]); console.log('OK  ', name, detail); };
const ko = (name, detail = '') => { results.push(['FAIL', name, detail]); console.log('FAIL', name, detail); };
async function check(name, fn) {
  try { const d = await fn(); ok(name, d || ''); } catch (e) { ko(name, String(e.message || e).split('\n')[0]); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Lundi, mardi et mercredi de la semaine en cours (format AAAA-MM-JJ, heure locale).
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = new Date();
const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
const day = (n) => iso(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + n));
const MON = day(0);
const TUE = day(1);
const WED = day(2);
const THU = day(3);
const FRI = day(4);

(async () => {
  const { SEED_RECIPES } = await import('../src/data.js');
  const { SEED_RECIPES_V2 } = await import('../src/recipes-more.js');
  const SEED_COUNT = SEED_RECIPES.length + SEED_RECIPES_V2.length;
  const browser = await chromium.launch();
  const ctxA = await browser.newContext(phone);
  const ctxB = await browser.newContext(phone);
  const A = await ctxA.newPage();
  const B = await ctxB.newPage();
  const errors = [];
  for (const [n, p] of [['A', A], ['B', B]]) {
    p.on('pageerror', (e) => errors.push(`${n} pageerror: ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error') errors.push(`${n} console: ${m.text().slice(0, 200)}`); });
  }
  const shot = (p, name) => p.screenshot({ path: `${SHOTS}/${name}.png` });
  const closeSheet = async (p) => { await p.locator('.sheet-wrap.open [aria-label="Fermer"]').last().click(); await sleep(350); };

  // 1. Camille crée le foyer
  await A.goto(BASE);
  await A.getByRole('button', { name: 'Créer notre foyer' }).waitFor();
  await shot(A, '01-accueil');
  await A.getByRole('button', { name: 'Créer notre foyer' }).click();
  await A.getByRole('textbox', { name: 'Nom du foyer' }).fill('Famille Test');
  await A.getByRole('textbox', { name: 'Votre prénom' }).fill('Camille');
  await A.getByRole('button', { name: 'Créer le foyer' }).click();
  let link;
  await check('Création du foyer + fenêtre d\'invitation', async () => {
    await A.getByRole('dialog', { name: 'Foyer créé 🎉' }).waitFor({ timeout: 20000 });
    link = (await A.locator('.invite-box code').textContent()).trim();
    if (!/#join=[A-Za-z0-9]{20}$/.test(link)) throw new Error(`lien inattendu ${link}`);
    return link.replace(/.*#join=/, 'code ');
  });
  await sleep(400);
  await shot(A, '02-invitation');
  await closeSheet(A);

  await check(`${SEED_COUNT} recettes de départ`, async () => {
    await A.getByRole('button', { name: /Recettes/ }).last().click();
    await A.getByText(`${SEED_COUNT} recettes`).waitFor({ timeout: 15000 });
  });
  await shot(A, '03-recettes');

  // 2. Léo rejoint avec le lien
  await check('Léo rejoint avec le lien d\'invitation', async () => {
    await B.goto(link.replace('http://127.0.0.1:5173/', BASE.replace('?emu', '') + '?emu'));
    await B.getByText('Vous êtes invité !').waitFor({ timeout: 15000 });
    await B.getByRole('textbox', { name: 'Votre prénom' }).fill('Léo');
    await B.getByRole('button', { name: 'Rejoindre' }).click();
    await B.locator('.household-name', { hasText: 'Famille Test' }).waitFor({ timeout: 15000 });
  });

  await check('Camille voit Léo dans les membres (temps réel)', async () => {
    await A.getByRole('button', { name: /Réglages/ }).click();
    const t0 = Date.now();
    await A.locator('.card .chip', { hasText: 'Léo' }).waitFor({ timeout: 15000 });
    return `${Date.now() - t0} ms`;
  });

  // 3. Calendrier : Camille planifie un chili lundi soir
  await A.getByRole('button', { name: 'Semaine', exact: true }).click();
  await A.locator(`#day-${MON} .slot`).nth(1).click();
  await A.getByRole('button', { name: '+ Ajouter une recette' }).click();
  await A.locator('.sheet-wrap.open').last().getByRole('searchbox').fill('chili');
  await A.locator('.picker-row', { hasText: 'Chili con carne' }).click();
  await sleep(400);
  await shot(A, '05-creneau');
  await A.getByRole('button', { name: 'Terminé' }).click();
  await sleep(300);

  await check('Léo voit le chili lundi soir (temps réel)', async () => {
    const t0 = Date.now();
    await B.locator(`#day-${MON} .slot`).nth(1).filter({ hasText: 'Chili con carne' }).waitFor({ timeout: 15000 });
    return `${Date.now() - t0} ms`;
  });

  // 4. Mardi midi : Léo à la cantine, curry pour 3
  await A.locator(`#day-${TUE} .slot`).nth(0).click();
  await A.locator('.sheet-wrap.open .chip', { hasText: 'Léo' }).click();
  await check('Cantine : portions 4 → 3', async () => {
    const v = (await A.locator('.sheet-wrap.open .stepper-value').first().textContent()).trim();
    if (v !== '3') throw new Error(`portions = ${v}`);
  });
  await A.getByRole('button', { name: '+ Ajouter une recette' }).click();
  await A.locator('.sheet-wrap.open').last().getByRole('searchbox').fill('curry');
  await A.locator('.picker-row', { hasText: 'Curry de pois chiches' }).click();
  await sleep(300);
  await shot(A, '06-cantine');
  await A.getByRole('button', { name: 'Terminé' }).click();
  // Mercredi midi : tout le monde à la cantine
  await A.locator(`#day-${WED} .slot`).nth(0).click();
  await A.locator('.sheet-wrap.open .chip', { hasText: 'Léo' }).click();
  await A.locator('.sheet-wrap.open .chip', { hasText: 'Camille' }).click();
  await A.getByRole('button', { name: 'Terminé' }).click();
  await sleep(500);
  await check('Créneau « tout le monde à la cantine » affiché', async () => {
    await A.locator(`#day-${WED} .slot`).nth(0).filter({ hasText: 'Tout le monde à la cantine' }).waitFor({ timeout: 5000 });
  });
  await A.evaluate(() => window.scrollTo(0, 0));
  await shot(A, '04-semaine');

  // 5. Divers : Léo ajoute du dentifrice et des piles
  await B.getByRole('button', { name: /Courses/ }).click();
  await B.getByRole('tab', { name: /Divers/ }).click();
  await B.getByRole('button', { name: '+ Dentifrice' }).click();
  await B.getByRole('textbox', { name: 'Article à ajouter' }).fill('Piles AA');
  await B.getByRole('textbox', { name: 'Quantité' }).fill('4');
  await B.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await sleep(500);
  await shot(B, '08-divers');

  // 6. En magasin chez Camille
  await A.getByRole('button', { name: /Courses/ }).click();
  await A.getByRole('tab', { name: /En magasin/ }).click();
  await check('Camille voit Dentifrice et Piles de Léo', async () => {
    await A.locator('.item', { hasText: 'Dentifrice' }).waitFor({ timeout: 15000 });
    await A.locator('.item', { hasText: 'Piles AA' }).waitFor({ timeout: 15000 });
  });
  await check('Oignons cumulés : 2 (chili) + 0,75 (curry pour 3) → 3', async () => {
    const t = await A.locator('.item', { hasText: 'Oignon' }).locator('.item-qty').textContent();
    if (t.trim() !== '3') throw new Error(`quantité « ${t.trim()} »`);
  });
  await check('Riz cumulé : 300 g + 225 g → 530 g', async () => {
    const t = await A.locator('.item', { hasText: 'Riz' }).locator('.item-qty').textContent();
    if (t.trim() !== '530 g') throw new Error(`quantité « ${t.trim()} »`);
  });
  await A.locator('.item', { hasText: 'Oignon' }).locator('input.check').check();
  await A.locator('.item', { hasText: 'Dentifrice' }).locator('input.check').check();
  await sleep(500);
  await shot(A, '07-en-magasin');
  await B.getByRole('tab', { name: /En magasin/ }).click();
  await check('Léo voit Oignon et Dentifrice cochés (temps réel)', async () => {
    const t0 = Date.now();
    await B.locator('.item.done', { hasText: 'Oignon' }).waitFor({ timeout: 15000 });
    await B.locator('.item.done', { hasText: 'Dentifrice' }).waitFor({ timeout: 15000 });
    return `${Date.now() - t0} ms`;
  });

  // 7. Hors ligne
  await ctxB.setOffline(true);
  await B.locator('.item', { hasText: 'Poivron' }).locator('input.check').check();
  await check('Léo hors ligne : indicateur « Hors ligne » et case cochée localement', async () => {
    await B.locator('.sync.off', { hasText: 'Hors ligne' }).waitFor({ timeout: 5000 });
    await B.locator('.item.done', { hasText: 'Poivron' }).waitFor({ timeout: 5000 });
  });
  await sleep(2500);
  await check('Camille ne voit pas encore le poivron coché', async () => {
    if (await A.locator('.item.done', { hasText: 'Poivron' }).count()) throw new Error('déjà synchronisé ?');
  });
  await ctxB.setOffline(false);
  await check('Retour du réseau : Camille voit le poivron coché', async () => {
    const t0 = Date.now();
    await A.locator('.item.done', { hasText: 'Poivron' }).waitFor({ timeout: 45000 });
    return `${Date.now() - t0} ms après reconnexion`;
  });

  // 8. Recette avec photo
  if (!fs.existsSync(PHOTO)) {
    const p = await ctxA.newPage();
    await p.setViewportSize({ width: 1200, height: 900 });
    await p.setContent('<div style="width:1200px;height:900px;background:radial-gradient(circle at 40% 40%,#f6c453,#d9732f 45%,#7a3b12)"></div>');
    await p.screenshot({ path: PHOTO, type: 'jpeg', quality: 90 });
    await p.close();
  }
  await A.getByRole('button', { name: /Recettes/ }).last().click();
  await A.getByRole('button', { name: 'Nouvelle recette' }).click();
  await A.getByRole('textbox', { name: 'Nom de la recette' }).fill('Tarte aux abricots');
  await A.locator('#photo-input').setInputFiles(PHOTO);
  await A.locator('.photo-edit img').waitFor({ timeout: 10000 });
  await A.getByRole('textbox', { name: 'Ingrédient' }).first().fill('Abricots');
  await A.getByRole('textbox', { name: 'Quantité' }).first().fill('600');
  await A.getByRole('combobox', { name: 'Unité' }).first().selectOption('g');
  await A.getByRole('button', { name: '+ Ajouter un ingrédient' }).click();
  await A.getByRole('textbox', { name: 'Ingrédient' }).nth(1).fill('Pâte brisée');
  await A.getByRole('textbox', { name: 'Quantité' }).nth(1).fill('1');
  await check('Rayon deviné automatiquement (pâte brisée → frais)', async () => {
    const v = await A.getByRole('combobox', { name: 'Rayon' }).nth(1).inputValue();
    if (v !== 'frais') throw new Error(`rayon = ${v}`);
  });
  await A.getByRole('combobox', { name: 'Catégorie' }).selectOption('Dessert');
  await A.getByRole('textbox', { name: 'Préparation' }).fill('Étaler la pâte.\nDisposer les abricots.\nCuire 35 min à 180 °C.');
  await shot(A, '10-formulaire');
  await A.getByRole('button', { name: 'Enregistrer' }).click();
  await check('Léo voit la nouvelle recette avec sa photo', async () => {
    await B.getByRole('button', { name: /Recettes/ }).last().click();
    await B.getByRole('searchbox').fill('abricot');
    await B.locator('.recipe-item', { hasText: 'Tarte aux abricots' }).locator('img.thumb').waitFor({ timeout: 15000 });
    await B.locator('.recipe-item', { hasText: 'Tarte aux abricots' }).locator('.recipe-main').click();
    await B.locator('.sheet-wrap.open img.photo').waitFor({ timeout: 15000 });
    const size = await B.locator('.sheet-wrap.open img.photo').evaluate((img) => img.naturalWidth);
    return `photo ${size} px de large`;
  });
  await check('Fiche recette : 3 étapes de préparation affichées', async () => {
    const n = await B.locator('.sheet-wrap.open ol.steps li').count();
    const txt = await B.locator('.sheet-wrap.open .sheet-body').textContent();
    if (n !== 3 || /\[object|null/.test(txt)) throw new Error(`${n} étapes, texte suspect : ${/\[object|null/.test(txt)}`);
  });
  await sleep(300);
  await shot(B, '09-fiche-recette');
  await closeSheet(B);

  // 9. Placard
  await A.getByRole('button', { name: /Courses/ }).click();
  await A.getByRole('tab', { name: /Recettes/ }).click();
  await A.getByRole('button', { name: 'Toujours à la maison : Riz' }).click();
  await check('Riz ajouté au placard → retiré de la liste', async () => {
    await A.getByText(/au placard : .*Riz/).waitFor({ timeout: 5000 });
    if (await A.locator('.item .item-name', { hasText: /^Riz/ }).count()) throw new Error('toujours dans la liste');
  });
  await shot(A, '11-courses-recettes');
  await A.getByRole('button', { name: /Réglages/ }).click();
  await sleep(300);
  await shot(A, '12-reglages');

  // 9 bis. Restes : jeudi soir, hachis parmentier pour 2 cuisiné pour 4 → vendredi midi
  await A.getByRole('button', { name: 'Semaine', exact: true }).click();
  await A.locator(`#day-${THU} .slot`).nth(1).click();
  const sheet = A.locator('.sheet-wrap.open').last();
  const eaters = sheet.getByRole('group', { name: 'Personnes qui mangent à ce repas' });
  await eaters.getByRole('button', { name: 'Moins' }).click();
  await eaters.getByRole('button', { name: 'Moins' }).click();
  await A.getByRole('button', { name: '+ Ajouter une recette' }).click();
  await A.locator('.sheet-wrap.open').last().getByRole('searchbox').fill('hachis');
  await A.locator('.picker-row', { hasText: 'Hachis parmentier' }).click();
  await sleep(300);
  await sheet.getByRole('button', { name: /Faire ×2 pour avoir des restes \(4 portions\)/ }).click();
  await check('Restes : « 4 portions pour 2 personnes = 2 repas »', async () => {
    const t = (await sheet.locator('.lo-info').textContent()).trim();
    if (!t.startsWith('4 portions pour 2 personnes = 2 repas (dont 1 de restes)')) throw new Error(`texte « ${t} »`);
    return t;
  });
  await sheet.getByRole('button', { name: 'Au prochain repas (vendredi midi)' }).click();
  await check('Restes placés : « Restes → vendredi midi · 👥 2 »', async () => {
    await sheet.locator('.lo-target', { hasText: 'Restes → vendredi midi · 👥 2' }).waitFor({ timeout: 5000 });
  });
  await sleep(300);
  await shot(A, '13-restes-creneau');
  await sheet.getByRole('button', { name: 'Terminé' }).click();
  await sleep(400);
  await check('Calendrier : jeudi soir « 🍳 pour 4 · ♻️ → vendredi midi », vendredi midi = restes', async () => {
    await A.locator(`#day-${THU} .slot`).nth(1).filter({ hasText: '🍳 pour 4 · ♻️ → vendredi midi' }).waitFor({ timeout: 5000 });
    await A.locator(`#day-${FRI} .slot`).nth(0).filter({ hasText: 'Hachis parmentier · restes de jeudi soir' }).waitFor({ timeout: 5000 });
  });
  await A.locator(`#day-${THU}`).scrollIntoViewIfNeeded();
  await shot(A, '14-restes-semaine');
  await check('Léo voit les restes de vendredi midi (temps réel)', async () => {
    await B.getByRole('button', { name: 'Semaine', exact: true }).click();
    await B.locator(`#day-${FRI} .slot`).nth(0).filter({ hasText: 'restes de jeudi soir' }).waitFor({ timeout: 15000 });
  });
  await check('Liste de courses : bœuf haché = 500 g (chili) + 500 g (hachis pour 4) = 1 kg', async () => {
    await A.getByRole('button', { name: /Courses/ }).click();
    await A.getByRole('tab', { name: /En magasin/ }).click();
    const t = await A.locator('.item', { hasText: 'Bœuf haché' }).locator('.item-qty').textContent();
    if (t.trim() !== '1 kg') throw new Error(`quantité « ${t.trim()} »`);
  });
  await A.getByRole('button', { name: 'Semaine', exact: true }).click();
  await A.locator(`#day-${FRI} .slot`).nth(0).click();
  await check('Fiche de vendredi midi : section « ♻️ Restes » avec le hachis de jeudi soir', async () => {
    await A.locator('.sheet-wrap.open .lo-target', { hasText: 'Hachis parmentier · de jeudi soir' }).waitFor({ timeout: 5000 });
  });
  await sleep(300);
  await shot(A, '15-restes-cible');
  await A.getByRole('button', { name: 'Terminé' }).click();
  await sleep(300);

  // 9 ter. Camille ouvre l'app dans un 2e navigateur : même prénom = même personne
  const ctxD = await browser.newContext(phone);
  const D = await ctxD.newPage();
  await D.goto(link.replace('http://127.0.0.1:5173/', BASE.replace('?emu', '') + '?emu'));
  await D.getByRole('textbox', { name: 'Votre prénom' }).fill('Camille');
  await D.getByRole('button', { name: 'Rejoindre' }).click();
  await D.locator('.household-name', { hasText: 'Famille Test' }).waitFor({ timeout: 15000 });
  await check('Même prénom sur 2 navigateurs : une seule « Camille (moi) · 2 appareils »', async () => {
    await A.getByRole('button', { name: /Réglages/ }).click();
    await A.locator('.card .chip', { hasText: 'Camille (moi) · 2 appareils' }).waitFor({ timeout: 15000 });
    const chips = await A.locator('.card .chip.static').allTextContents();
    if (chips.length !== 2) throw new Error(`membres affichés : ${chips.join(' | ')}`);
    await D.getByRole('button', { name: /Réglages/ }).click();
    await D.locator('.card .chip', { hasText: 'Camille (moi) · 2 appareils' }).waitFor({ timeout: 15000 });
    return chips.join(' | ');
  });
  await sleep(300);
  await shot(A, '16-membres-fusionnes');
  await check('Calendrier : 2 personnes (pas 3) et « tout le monde à la cantine » toujours vrai', async () => {
    await A.getByRole('button', { name: 'Semaine', exact: true }).click();
    await A.locator(`#day-${WED} .slot`).nth(0).filter({ hasText: 'Tout le monde à la cantine' }).waitFor({ timeout: 5000 });
    await A.locator(`#day-${FRI} .slot`).nth(1).click();
    await A.locator('.sheet-wrap.open .chips .chip').first().waitFor({ timeout: 5000 });
    const chips = await A.locator('.sheet-wrap.open .chips .chip').allTextContents();
    await A.getByRole('button', { name: 'Terminé' }).click();
    if (chips.length !== 2) throw new Error(`puces : ${chips.join(' | ')}`);
    return chips.join(' | ');
  });
  await check('Renommer depuis un appareil renomme les deux (toujours regroupés)', async () => {
    await D.getByRole('textbox', { name: 'Mon prénom' }).fill('Cam');
    await D.getByRole('textbox', { name: 'Mon prénom' }).press('Enter');
    await D.getByRole('textbox', { name: 'Nom du foyer' }).click(); // change → enregistrement
    await A.getByRole('button', { name: /Réglages/ }).click();
    await A.locator('.card .chip', { hasText: 'Cam (moi) · 2 appareils' }).waitFor({ timeout: 15000 });
  });
  await ctxD.close();

  // 10. Mauvais code
  const ctxC = await browser.newContext(phone);
  const C = await ctxC.newPage();
  await check('Code inconnu refusé', async () => {
    await C.goto(`${BASE}#join=AAAAAAAAAAAAAAAAAAAA`);
    await C.getByRole('textbox', { name: 'Votre prénom' }).fill('Intrus');
    await C.getByRole('button', { name: 'Rejoindre' }).click();
    await C.getByText('Ce code ne correspond à aucun foyer').waitFor({ timeout: 15000 });
  });

  // 11. Règles : un inconnu authentifié ne peut rien lire
  const hid = link.replace(/.*#join=/, '');
  await check('Règles : un inconnu ne peut ni lire le foyer, ni ses recettes, ni lister les foyers', async () => {
    const r = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}' });
    const { idToken } = await r.json();
    const base = 'http://127.0.0.1:8080/v1/projects/demo-recettes/databases/(default)/documents';
    const auth = { Authorization: `Bearer ${idToken}` };
    const codes = [];
    for (const path of [`/households/${hid}`, `/households/${hid}/recipes`, `/households/${hid}/plan`, '/households']) {
      codes.push((await fetch(base + path, { headers: auth })).status);
    }
    if (codes.some((c) => c !== 403)) throw new Error(`codes ${codes}`);
    return `HTTP ${codes.join(', ')}`;
  });

  // 12. Foyer créé avec l'ancienne version : les nouvelles recettes sont ajoutées une seule fois
  await check('Mise à niveau d\'un ancien foyer : recette manquante rajoutée, sans doublon', async () => {
    const base = `http://127.0.0.1:8080/v1/projects/demo-recettes/databases/(default)/documents/households/${hid}`;
    const owner = { Authorization: 'Bearer owner', 'content-type': 'application/json' };
    let r = await fetch(`${base}/recipes/seed-tiramisu`, { method: 'DELETE', headers: owner });
    if (!r.ok) throw new Error(`DELETE ${r.status}`);
    await A.getByRole('button', { name: /Recettes/ }).last().click();
    await A.getByText(`${SEED_COUNT} recettes`).waitFor({ timeout: 10000 }); // 118 - 1 + tarte aux abricots
    r = await fetch(`${base}?updateMask.fieldPaths=seedVersion`, { method: 'PATCH', headers: owner, body: JSON.stringify({ fields: { seedVersion: { integerValue: '1' } } }) });
    if (!r.ok) throw new Error(`PATCH ${r.status}`);
    await A.reload();
    await A.getByRole('button', { name: /Recettes/ }).last().click();
    await A.getByText(`${SEED_COUNT + 1} recettes`).waitFor({ timeout: 15000 });
    await A.getByRole('searchbox').fill('tiramisu');
    await A.locator('.recipe-item', { hasText: 'Tiramisu' }).waitFor({ timeout: 5000 });
    const hh = await (await fetch(base, { headers: owner })).json();
    if (hh.fields.seedVersion.integerValue !== '2') throw new Error(`seedVersion ${JSON.stringify(hh.fields.seedVersion)}`);
    const toasts = await Promise.all([A, B].map((p) => p.locator('#toast').allTextContents()));
    return `toujours ${SEED_COUNT + 1} recettes, seedVersion 2 ${toasts.flat().join(' ').slice(0, 60)}`;
  });

  await check('Bouton « Ajouter la recette de départ manquante » dans Réglages', async () => {
    const base = `http://127.0.0.1:8080/v1/projects/demo-recettes/databases/(default)/documents/households/${hid}`;
    const r = await fetch(`${base}/recipes/seed-gaufre`, { method: 'DELETE', headers: { Authorization: 'Bearer owner' } });
    if (!r.ok) throw new Error(`DELETE ${r.status}`);
    await A.getByRole('button', { name: /Réglages/ }).click();
    await A.getByText(`📖 ${SEED_COUNT} recettes dans le carnet.`).waitFor({ timeout: 10000 });
    await A.getByRole('button', { name: 'Ajouter la recette de départ manquante' }).click();
    await A.getByText(`📖 ${SEED_COUNT + 1} recettes dans le carnet.`).waitFor({ timeout: 10000 });
    if (await A.getByRole('button', { name: /recettes? de départ manquantes?/ }).count()) throw new Error('bouton toujours là');
  });
  await A.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(300);
  await shot(A, '17-a-propos');

  console.log('\n--- Erreurs console ---');
  console.log(errors.length ? errors.join('\n') : '(aucune)');
  console.log('\n--- Bilan ---');
  const failed = results.filter((r) => r[0] === 'FAIL').length;
  console.log(`${results.length - failed} OK, ${failed} échec(s)`);
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})().catch((e) => { console.error('CRASH', e); process.exit(1); });
