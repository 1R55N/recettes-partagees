// Tests du calcul de la liste de courses : `npm test`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildShoppingList, normKey, mondayOf, isoDate, weekDays, fmtQty, scaledLabel } from '../src/logic.js';
import { SEED_RECIPES, DEFAULT_PANTRY } from '../src/data.js';

const recipes = new Map(SEED_RECIPES.map((r, i) => [String(i), r]));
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
