// Tests du calcul de la liste de courses : `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildShoppingList, normKey, mondayOf, isoDate, weekDays, fmtQty, scaledLabel,
  portionsOf, mealsCount, leftoversSummary, slotsAfter, memberGroups, groupIsAway,
} from '../src/logic.js';
import { SEED_RECIPES, DEFAULT_PANTRY, UNITS, AISLES, CATEGORIES } from '../src/data.js';
import { SEED_RECIPES_V2 } from '../src/recipes-more.js';

const ALL_SEEDS = [...SEED_RECIPES, ...SEED_RECIPES_V2];
const recipes = new Map(ALL_SEEDS.map((r, i) => [String(i), r]));
const idOf = (name) => [...recipes].find(([, r]) => r.name === name)[0];
const days = weekDays('2026-12-14');
const pantry = new Set(DEFAULT_PANTRY.map(normKey));

function list(plan) {
  const { items, excluded } = buildShoppingList(new Map(plan), recipes, pantry, days);
  return { byName: Object.fromEntries(items.map((i) => [i.name, i])), excluded };
}

test('les ingrédients identiques s\'additionnent, mis à l\'échelle des portions', () => {
  const { byName } = list([
    ['2026-12-14_soir', { dishes: [idOf('Chili con carne')], servings: 4 }],
    ['2026-12-17_soir', { dishes: [idOf('Spaghetti bolognaise')], servings: 6 }],
  ]);
  assert.equal(byName['Bœuf haché'].label, '1,1 kg'); // 500 g + 400 g × 1,5
  assert.deepEqual(byName['Bœuf haché'].sources, ['Chili con carne', 'Spaghetti bolognaise']);
  assert.equal(byName['Oignon'].label, '4'); // 2 + 1 × 1,5 = 3,5 → 4
});

test('un repas à 0 personne (cantine) et les autres semaines sont ignorés', () => {
  const { byName } = list([
    ['2026-12-16_midi', { dishes: [idOf('Ratatouille')], servings: 0 }],
    ['2026-12-21_soir', { dishes: [idOf('Tartiflette')], servings: 4 }],
  ]);
  assert.deepEqual(byName, {});
});

test('le placard exclut les ingrédients', () => {
  const { byName, excluded } = list([['2026-12-14_soir', { dishes: [idOf('Ratatouille')], servings: 4 }]]);
  assert.equal(byName["Huile d'olive"], undefined);
  assert.deepEqual(excluded, ["Huile d'olive"]);
});

test('arrondis et unités lisibles', () => {
  assert.equal(fmtQty(1500, 'g'), '1,5 kg');
  assert.equal(fmtQty(400, 'ml'), '40 cl');
  assert.equal(fmtQty(2, 'gousse'), '2 gousses');
  assert.equal(scaledLabel({ qty: 3, unit: '' }, 0.5), '2'); // 1,5 œuf → 2
  assert.equal(scaledLabel({ qty: 2, unit: 'c. à soupe' }, 0.75), '1,5 c. à soupe');
});

test('normalisation des noms et des semaines', () => {
  assert.equal(normKey('Oignons'), normKey('oignon'));
  assert.equal(normKey('Œufs'), 'oeuf');
  assert.equal(isoDate(mondayOf(new Date(2026, 11, 13))), '2026-12-07'); // dimanche → lundi précédent
  assert.equal(isoDate(mondayOf(new Date(2026, 11, 14))), '2026-12-14');
});

test('restes : 2 personnes, cuisiné pour 4 = 2 repas, ingrédients comptés une seule fois', () => {
  const hachis = idOf('Hachis parmentier'); // recette pour 4 : 500 g de bœuf haché
  const plan = [
    ['2026-12-17_soir', { dishes: [hachis], servings: 2, cook: 4 }],
    ['2026-12-18_midi', { dishes: [], servings: 2, leftovers: [{ from: '2026-12-17_soir', dishes: [hachis] }] }],
  ];
  const { byName } = list(plan);
  assert.equal(byName['Bœuf haché'].label, '500 g'); // 4 portions, pas 2 + 2
  assert.equal(byName['Pommes de terre'].label, '1 kg');
  assert.equal(portionsOf(plan[0][1]), 4);
  assert.equal(mealsCount(4, 2), 2);

  const summary = leftoversSummary(new Map(plan));
  assert.deepEqual(summary.get('2026-12-17_soir'), { extra: 2, used: 2, remaining: 0, targets: ['2026-12-18_midi'] });
  assert.equal(leftoversSummary(new Map([plan[0]])).get('2026-12-17_soir').remaining, 2);
});

test('restes : sans "cuisiner pour", rien ne change ; cuisiner pour plus tard compte les portions', () => {
  assert.equal(portionsOf({ servings: 3, cook: null }), 3);
  assert.equal(portionsOf({ servings: 3, cook: 2 }), 3); // jamais moins que les mangeurs
  assert.equal(leftoversSummary(new Map([['2026-12-14_soir', { dishes: ['x'], servings: 4 }]])).size, 0);
  const { byName } = list([['2026-12-16_midi', { dishes: [idOf('Chili con carne')], servings: 0, cook: 4 }]]);
  assert.equal(byName['Bœuf haché'].label, '500 g');
});

test('créneaux suivants, y compris en changeant de mois et d\'année', () => {
  assert.deepEqual(slotsAfter('2026-12-17_soir', 3), ['2026-12-18_midi', '2026-12-18_soir', '2026-12-19_midi']);
  assert.deepEqual(slotsAfter('2026-12-31_midi', 2), ['2026-12-31_soir', '2027-01-01_midi']);
});

test('recettes de départ : 118 recettes valides aux noms uniques', () => {
  assert.equal(ALL_SEEDS.length, 118);
  const keys = ALL_SEEDS.map((r) => normKey(r.name));
  assert.equal(new Set(keys).size, keys.length);
  const aisles = new Set(AISLES.map((a) => a.id));
  for (const r of ALL_SEEDS) {
    assert.ok(CATEGORIES.includes(r.category), r.name);
    assert.ok(r.servings > 0 && r.time > 0 && r.steps.length > 0, r.name);
    for (const g of r.ingredients) {
      assert.ok(UNITS.includes(g.unit) && aisles.has(g.aisle) && g.qty > 0, `${r.name} : ${g.name}`);
    }
  }
});

test('membres : le même prénom sur deux appareils = une seule personne', () => {
  const members = new Map([
    ['uid-safari', { name: 'Adrien' }], ['uid-appli', { name: ' adrien ' }], ['uid-leo', { name: 'Léo' }], ['uid-x', { name: '' }],
  ]);
  const groups = memberGroups(members);
  assert.deepEqual(groups.map((g) => [g.name, g.ids]), [['Adrien', ['uid-safari', 'uid-appli']], ['Léo', ['uid-leo']], ["Quelqu'un", ['uid-x']]]);
  const adrien = groups[0];
  assert.equal(groupIsAway(adrien, ['uid-appli']), true); // absent depuis un seul de ses appareils
  assert.equal(groupIsAway(adrien, ['uid-leo']), false);
  assert.equal(groupIsAway(adrien, undefined), false);
});
