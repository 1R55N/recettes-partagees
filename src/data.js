// Données de référence : rayons, unités et recettes de départ.

export const AISLES = [
  { id: 'fruits', label: 'Fruits & légumes', icon: '🥕' },
  { id: 'boulangerie', label: 'Boulangerie', icon: '🥖' },
  { id: 'viande', label: 'Boucherie & poisson', icon: '🥩' },
  { id: 'frais', label: 'Crèmerie & frais', icon: '🧀' },
  { id: 'epicerie', label: 'Épicerie salée', icon: '🥫' },
  { id: 'sucre', label: 'Épicerie sucrée', icon: '🍫' },
  { id: 'surgeles', label: 'Surgelés', icon: '🧊' },
  { id: 'boissons', label: 'Boissons', icon: '🧃' },
  { id: 'hygiene', label: 'Hygiène & beauté', icon: '🪥' },
  { id: 'entretien', label: 'Entretien & maison', icon: '🧽' },
  { id: 'bebe', label: 'Bébé & animaux', icon: '🍼' },
  { id: 'autre', label: 'Autre', icon: '🛒' },
];

export const UNITS = ['', 'g', 'kg', 'ml', 'cl', 'l', 'c. à soupe', 'c. à café', 'tranche', 'boîte', 'sachet', 'gousse', 'botte', 'pincée', 'paquet', 'pot'];

export const CATEGORIES = ['Plat', 'Entrée', 'Soupe', 'Dessert'];

// Articles proposés en boutons rapides dans l'onglet « Divers ».
export const QUICK_EXTRAS = [
  ['Dentifrice', 'hygiene'], ['Gel douche', 'hygiene'], ['Shampooing', 'hygiene'], ['Papier toilette', 'hygiene'],
  ['Mouchoirs', 'hygiene'], ['Déodorant', 'hygiene'], ['Liquide vaisselle', 'entretien'], ['Pastilles lave-vaisselle', 'entretien'],
  ['Lessive', 'entretien'], ['Éponges', 'entretien'], ['Sacs poubelle', 'entretien'], ['Essuie-tout', 'entretien'],
  ['Lait', 'frais'], ['Œufs', 'frais'], ['Beurre', 'frais'], ['Pain', 'boulangerie'], ['Café', 'sucre'], ['Eau', 'boissons'],
];

export const DEFAULT_PANTRY = ['Sel', 'Poivre', "Huile d'olive", 'Huile', 'Vinaigre'];

const i = (name, qty, unit, aisle) => ({ name, qty, unit, aisle });

export const SEED_RECIPES = [
  {
    name: 'Pâtes carbonara', category: 'Plat', time: 20, veg: false, servings: 4,
    ingredients: [i('Pâtes', 400, 'g', 'epicerie'), i('Lardons', 200, 'g', 'frais'), i('Œufs', 3, '', 'frais'), i('Parmesan', 60, 'g', 'frais'), i('Poivre', 1, 'pincée', 'epicerie')],
    steps: ['Cuire les pâtes dans une grande casserole d\'eau salée.', 'Faire dorer les lardons à la poêle sans matière grasse.', 'Battre les œufs avec le parmesan râpé et du poivre.', 'Égoutter les pâtes, hors du feu ajouter lardons et mélange œufs-parmesan, bien remuer et servir aussitôt.'],
  },
  {
    name: 'Spaghetti bolognaise', category: 'Plat', time: 40, veg: false, servings: 4,
    ingredients: [i('Spaghetti', 400, 'g', 'epicerie'), i('Bœuf haché', 400, 'g', 'viande'), i('Oignon', 1, '', 'fruits'), i('Carotte', 1, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i('Coulis de tomate', 500, 'g', 'epicerie'), i("Huile d'olive", 2, 'c. à soupe', 'epicerie')],
    steps: ['Émincer oignon, ail et carotte, les faire revenir dans l\'huile.', 'Ajouter le bœuf haché et le faire dorer.', 'Verser le coulis, saler, poivrer et laisser mijoter 20 min.', 'Cuire les spaghetti et servir avec la sauce.'],
  },
  {
    name: 'Poulet rôti et pommes de terre', category: 'Plat', time: 75, veg: false, servings: 4,
    ingredients: [i('Poulet entier', 1, '', 'viande'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Ail', 4, 'gousse', 'fruits'), i('Thym', 1, 'c. à café', 'epicerie'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie')],
    steps: ['Préchauffer le four à 200 °C.', 'Couper les pommes de terre en quartiers, les mettre dans un plat avec l\'ail, l\'huile et le thym.', 'Poser le poulet dessus, saler, poivrer.', 'Enfourner 1 h environ en arrosant de temps en temps.'],
  },
  {
    name: 'Gratin dauphinois', category: 'Plat', time: 75, veg: true, servings: 4,
    ingredients: [i('Pommes de terre', 1, 'kg', 'fruits'), i('Crème fraîche', 40, 'cl', 'frais'), i('Lait', 50, 'cl', 'frais'), i('Ail', 1, 'gousse', 'fruits'), i('Muscade', 1, 'pincée', 'epicerie')],
    steps: ['Préchauffer le four à 180 °C.', 'Éplucher et couper les pommes de terre en fines rondelles.', 'Les cuire 10 min dans le lait avec l\'ail, sel, poivre et muscade.', 'Verser dans un plat, ajouter la crème et cuire 1 h.'],
  },
  {
    name: 'Quiche lorraine', category: 'Plat', time: 45, veg: false, servings: 4,
    ingredients: [i('Pâte brisée', 1, '', 'frais'), i('Lardons', 200, 'g', 'frais'), i('Œufs', 3, '', 'frais'), i('Crème fraîche', 20, 'cl', 'frais'), i('Lait', 20, 'cl', 'frais'), i('Gruyère râpé', 100, 'g', 'frais')],
    steps: ['Préchauffer le four à 180 °C et étaler la pâte dans un moule.', 'Faire revenir les lardons.', 'Battre œufs, crème, lait, sel et poivre.', 'Répartir lardons et gruyère sur la pâte, verser l\'appareil et cuire 35 min.'],
  },
  {
    name: 'Omelette fromage-champignons', category: 'Plat', time: 15, veg: true, servings: 4,
    ingredients: [i('Œufs', 8, '', 'frais'), i('Champignons de Paris', 250, 'g', 'fruits'), i('Gruyère râpé', 80, 'g', 'frais'), i('Beurre', 20, 'g', 'frais')],
    steps: ['Émincer et faire revenir les champignons dans le beurre.', 'Battre les œufs avec sel et poivre.', 'Verser sur les champignons, parsemer de gruyère et cuire à feu doux.'],
  },
  {
    name: 'Croque-monsieur et salade', category: 'Plat', time: 20, veg: false, servings: 4,
    ingredients: [i('Pain de mie', 8, 'tranche', 'boulangerie'), i('Jambon', 4, 'tranche', 'frais'), i('Emmental', 8, 'tranche', 'frais'), i('Beurre', 40, 'g', 'frais'), i('Salade verte', 1, '', 'fruits')],
    steps: ['Beurrer les tranches de pain.', 'Garnir de jambon et d\'emmental, refermer.', 'Cuire au four à 200 °C 10 min ou à la poêle.', 'Servir avec la salade.'],
  },
  {
    name: 'Salade niçoise', category: 'Entrée', time: 30, veg: false, servings: 4,
    ingredients: [i('Thon au naturel', 2, 'boîte', 'epicerie'), i('Tomates', 4, '', 'fruits'), i('Œufs', 4, '', 'frais'), i('Haricots verts', 300, 'g', 'fruits'), i('Olives noires', 100, 'g', 'epicerie'), i('Salade verte', 1, '', 'fruits'), i('Pommes de terre', 400, 'g', 'fruits')],
    steps: ['Cuire les œufs 10 min, les pommes de terre et les haricots à l\'eau.', 'Laver la salade, couper les tomates.', 'Disposer le tout avec le thon et les olives, assaisonner.'],
  },
  {
    name: 'Soupe de légumes', category: 'Soupe', time: 45, veg: true, servings: 4,
    ingredients: [i('Carottes', 4, '', 'fruits'), i('Pommes de terre', 3, '', 'fruits'), i('Poireaux', 2, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Bouillon cube', 1, '', 'epicerie')],
    steps: ['Éplucher et couper tous les légumes.', 'Les couvrir d\'eau avec le bouillon cube.', 'Cuire 30 min puis mixer.'],
  },
  {
    name: 'Velouté de potiron', category: 'Soupe', time: 40, veg: true, servings: 4,
    ingredients: [i('Potiron', 1, 'kg', 'fruits'), i('Pommes de terre', 2, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Crème fraîche', 10, 'cl', 'frais'), i('Bouillon cube', 1, '', 'epicerie')],
    steps: ['Couper potiron, pommes de terre et oignon en morceaux.', 'Couvrir d\'eau avec le bouillon et cuire 25 min.', 'Mixer avec la crème, saler et poivrer.'],
  },
  {
    name: 'Chili con carne', category: 'Plat', time: 45, veg: false, servings: 4,
    ingredients: [i('Bœuf haché', 500, 'g', 'viande'), i('Haricots rouges', 1, 'boîte', 'epicerie'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Oignon', 2, '', 'fruits'), i('Poivron', 1, '', 'fruits'), i('Épices chili', 1, 'c. à café', 'epicerie'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire revenir oignons et poivron émincés.', 'Ajouter la viande et la faire dorer, puis les épices.', 'Ajouter tomates et haricots égouttés, mijoter 25 min.', 'Servir avec le riz.'],
  },
  {
    name: 'Curry de pois chiches', category: 'Plat', time: 30, veg: true, servings: 4,
    ingredients: [i('Pois chiches', 2, 'boîte', 'epicerie'), i('Lait de coco', 40, 'cl', 'epicerie'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Oignon', 1, '', 'fruits'), i('Curry', 2, 'c. à soupe', 'epicerie'), i('Épinards frais', 150, 'g', 'fruits'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire revenir l\'oignon avec le curry.', 'Ajouter tomates, lait de coco et pois chiches égouttés, mijoter 15 min.', 'Ajouter les épinards en fin de cuisson.', 'Servir avec le riz.'],
  },
  {
    name: 'Saumon, riz et brocolis', category: 'Plat', time: 25, veg: false, servings: 4,
    ingredients: [i('Pavés de saumon', 4, '', 'viande'), i('Riz', 300, 'g', 'epicerie'), i('Brocoli', 1, '', 'fruits'), i('Citron', 1, '', 'fruits')],
    steps: ['Cuire le riz.', 'Cuire le brocoli à la vapeur 8 min.', 'Poêler les pavés de saumon 4 min de chaque côté.', 'Servir avec un filet de citron.'],
  },
  {
    name: 'Hachis parmentier', category: 'Plat', time: 60, veg: false, servings: 4,
    ingredients: [i('Bœuf haché', 500, 'g', 'viande'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Lait', 20, 'cl', 'frais'), i('Beurre', 40, 'g', 'frais'), i('Gruyère râpé', 80, 'g', 'frais')],
    steps: ['Cuire les pommes de terre et les écraser en purée avec lait et beurre.', 'Faire revenir l\'oignon et la viande.', 'Dans un plat : viande puis purée, parsemer de gruyère.', 'Gratiner 20 min à 200 °C.'],
  },
  {
    name: 'Riz cantonais', category: 'Plat', time: 25, veg: false, servings: 4,
    ingredients: [i('Riz', 300, 'g', 'epicerie'), i('Œufs', 3, '', 'frais'), i('Dés de jambon', 200, 'g', 'frais'), i('Petits pois surgelés', 200, 'g', 'surgeles'), i('Oignons nouveaux', 2, '', 'fruits'), i('Sauce soja', 3, 'c. à soupe', 'epicerie')],
    steps: ['Cuire le riz la veille ou le laisser refroidir.', 'Faire une omelette fine et la couper en lanières.', 'Faire sauter riz, petits pois, jambon et oignons au wok.', 'Ajouter l\'omelette et la sauce soja.'],
  },
  {
    name: 'Lasagnes à la bolognaise', category: 'Plat', time: 80, veg: false, servings: 4,
    ingredients: [i('Feuilles de lasagnes', 250, 'g', 'epicerie'), i('Bœuf haché', 500, 'g', 'viande'), i('Coulis de tomate', 700, 'g', 'epicerie'), i('Oignon', 1, '', 'fruits'), i('Lait', 50, 'cl', 'frais'), i('Beurre', 50, 'g', 'frais'), i('Farine', 50, 'g', 'sucre'), i('Gruyère râpé', 100, 'g', 'frais')],
    steps: ['Préparer une bolognaise : oignon, viande, coulis, 20 min.', 'Préparer une béchamel : beurre, farine, puis lait en fouettant.', 'Alterner pâtes, bolognaise et béchamel dans un plat.', 'Parsemer de gruyère et cuire 40 min à 180 °C.'],
  },
  {
    name: 'Ratatouille', category: 'Plat', time: 60, veg: true, servings: 4,
    ingredients: [i('Courgettes', 2, '', 'fruits'), i('Aubergine', 1, '', 'fruits'), i('Poivrons', 2, '', 'fruits'), i('Tomates', 4, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i("Huile d'olive", 4, 'c. à soupe', 'epicerie')],
    steps: ['Couper tous les légumes en dés.', 'Faire revenir oignon et ail dans l\'huile.', 'Ajouter les légumes, saler, poivrer.', 'Laisser mijoter 40 min à couvert.'],
  },
  {
    name: 'Tarte tomate-moutarde', category: 'Plat', time: 40, veg: true, servings: 4,
    ingredients: [i('Pâte brisée', 1, '', 'frais'), i('Tomates', 4, '', 'fruits'), i('Moutarde', 2, 'c. à soupe', 'epicerie'), i('Emmental râpé', 80, 'g', 'frais')],
    steps: ['Étaler la pâte dans un moule et la tartiner de moutarde.', 'Parsemer d\'emmental et couvrir de rondelles de tomates.', 'Cuire 30 min à 200 °C.'],
  },
  {
    name: 'Fajitas au poulet', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Tortillas', 8, '', 'epicerie'), i('Blancs de poulet', 4, '', 'viande'), i('Poivrons', 2, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Crème fraîche', 20, 'cl', 'frais'), i('Épices fajitas', 1, 'sachet', 'epicerie')],
    steps: ['Couper poulet, poivrons et oignon en lanières.', 'Les faire sauter avec les épices.', 'Réchauffer les tortillas et garnir avec la crème.'],
  },
  {
    name: 'Pizza maison', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Pâte à pizza', 1, '', 'frais'), i('Coulis de tomate', 200, 'g', 'epicerie'), i('Mozzarella', 2, '', 'frais'), i('Jambon', 4, 'tranche', 'frais'), i('Champignons de Paris', 150, 'g', 'fruits')],
    steps: ['Préchauffer le four à 240 °C.', 'Étaler la pâte, la couvrir de coulis.', 'Ajouter jambon, champignons émincés et mozzarella.', 'Cuire 12 à 15 min.'],
  },
  {
    name: 'Steak haché et purée maison', category: 'Plat', time: 35, veg: false, servings: 4,
    ingredients: [i('Steaks hachés', 4, '', 'viande'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Lait', 25, 'cl', 'frais'), i('Beurre', 50, 'g', 'frais')],
    steps: ['Cuire les pommes de terre 20 min à l\'eau salée.', 'Les écraser avec le lait chaud et le beurre.', 'Cuire les steaks à la poêle.'],
  },
  {
    name: 'Poulet crème-champignons et tagliatelles', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Escalopes de poulet', 4, '', 'viande'), i('Champignons de Paris', 250, 'g', 'fruits'), i('Crème fraîche', 20, 'cl', 'frais'), i('Échalote', 1, '', 'fruits'), i('Tagliatelles', 400, 'g', 'epicerie')],
    steps: ['Dorer les escalopes coupées en morceaux.', 'Ajouter échalote et champignons émincés.', 'Verser la crème et laisser réduire 5 min.', 'Servir avec les tagliatelles.'],
  },
  {
    name: 'Gnocchis tomate-mozzarella', category: 'Plat', time: 20, veg: true, servings: 4,
    ingredients: [i('Gnocchis', 800, 'g', 'frais'), i('Coulis de tomate', 400, 'g', 'epicerie'), i('Mozzarella', 1, '', 'frais'), i('Basilic', 1, 'botte', 'fruits')],
    steps: ['Faire dorer les gnocchis à la poêle.', 'Ajouter le coulis et chauffer 5 min.', 'Ajouter la mozzarella en morceaux et le basilic.'],
  },
  {
    name: 'Taboulé', category: 'Entrée', time: 20, veg: true, servings: 4,
    ingredients: [i('Semoule', 250, 'g', 'epicerie'), i('Tomates', 3, '', 'fruits'), i('Concombre', 1, '', 'fruits'), i('Menthe', 1, 'botte', 'fruits'), i('Persil', 1, 'botte', 'fruits'), i('Citron', 2, '', 'fruits'), i("Huile d'olive", 4, 'c. à soupe', 'epicerie')],
    steps: ['Faire gonfler la semoule avec le jus des citrons, l\'huile et un peu d\'eau.', 'Couper tomates et concombre en petits dés, ciseler les herbes.', 'Mélanger et laisser 1 h au frais.'],
  },
  {
    name: 'Salade de lentilles', category: 'Entrée', time: 35, veg: true, servings: 4,
    ingredients: [i('Lentilles vertes', 250, 'g', 'epicerie'), i('Carottes', 2, '', 'fruits'), i('Échalote', 1, '', 'fruits'), i('Moutarde', 1, 'c. à soupe', 'epicerie'), i('Vinaigre', 2, 'c. à soupe', 'epicerie'), i('Huile', 3, 'c. à soupe', 'epicerie')],
    steps: ['Cuire les lentilles 25 min avec les carottes en dés.', 'Préparer une vinaigrette avec moutarde, vinaigre, huile et échalote.', 'Mélanger aux lentilles tièdes.'],
  },
  {
    name: 'Poisson pané et haricots verts', category: 'Plat', time: 25, veg: false, servings: 4,
    ingredients: [i('Poisson pané surgelé', 8, '', 'surgeles'), i('Haricots verts surgelés', 600, 'g', 'surgeles'), i('Citron', 1, '', 'fruits')],
    steps: ['Cuire le poisson pané au four selon le paquet.', 'Cuire les haricots verts à la poêle ou à l\'eau.', 'Servir avec du citron.'],
  },
  {
    name: 'Tartiflette', category: 'Plat', time: 60, veg: false, servings: 4,
    ingredients: [i('Pommes de terre', 1, 'kg', 'fruits'), i('Reblochon', 1, '', 'frais'), i('Lardons', 200, 'g', 'frais'), i('Oignon', 2, '', 'fruits'), i('Crème fraîche', 20, 'cl', 'frais')],
    steps: ['Cuire les pommes de terre et les couper en rondelles.', 'Faire revenir oignons et lardons.', 'Mélanger avec la crème dans un plat, poser le reblochon coupé en deux.', 'Cuire 25 min à 200 °C.'],
  },
  {
    name: 'Nouilles sautées poulet-légumes', category: 'Plat', time: 25, veg: false, servings: 4,
    ingredients: [i('Nouilles chinoises', 300, 'g', 'epicerie'), i('Blancs de poulet', 3, '', 'viande'), i('Carottes', 2, '', 'fruits'), i('Poivron', 1, '', 'fruits'), i('Sauce soja', 4, 'c. à soupe', 'epicerie'), i('Ail', 2, 'gousse', 'fruits')],
    steps: ['Cuire les nouilles.', 'Faire sauter le poulet en lanières avec l\'ail.', 'Ajouter carottes et poivron en julienne.', 'Ajouter nouilles et sauce soja, bien mélanger.'],
  },
  {
    name: 'Crêpes', category: 'Dessert', time: 30, veg: true, servings: 4,
    ingredients: [i('Farine', 250, 'g', 'sucre'), i('Œufs', 4, '', 'frais'), i('Lait', 50, 'cl', 'frais'), i('Sucre', 30, 'g', 'sucre'), i('Beurre', 50, 'g', 'frais')],
    steps: ['Mélanger farine et sucre, ajouter les œufs.', 'Verser le lait petit à petit en fouettant, puis le beurre fondu.', 'Laisser reposer 1 h et cuire à la poêle.'],
  },
  {
    name: 'Mousse au chocolat', category: 'Dessert', time: 20, veg: true, servings: 4,
    ingredients: [i('Chocolat noir', 200, 'g', 'sucre'), i('Œufs', 6, '', 'frais'), i('Sucre', 30, 'g', 'sucre')],
    steps: ['Faire fondre le chocolat.', 'Séparer les blancs des jaunes, mélanger les jaunes au chocolat.', 'Monter les blancs en neige avec le sucre et les incorporer délicatement.', 'Réserver 3 h au frais.'],
  },
  {
    name: 'Gâteau au yaourt', category: 'Dessert', time: 45, veg: true, servings: 6,
    ingredients: [i('Yaourt nature', 1, '', 'frais'), i('Sucre', 200, 'g', 'sucre'), i('Farine', 270, 'g', 'sucre'), i('Œufs', 3, '', 'frais'), i('Huile', 8, 'cl', 'epicerie'), i('Levure chimique', 1, 'sachet', 'sucre')],
    steps: ['Préchauffer le four à 180 °C.', 'Mélanger le yaourt, le sucre et les œufs.', 'Ajouter farine, levure puis huile.', 'Verser dans un moule beurré et cuire 35 min.'],
  },
  {
    name: 'Compote de pommes', category: 'Dessert', time: 30, veg: true, servings: 4,
    ingredients: [i('Pommes', 1.5, 'kg', 'fruits'), i('Sucre', 50, 'g', 'sucre'), i('Cannelle', 1, 'c. à café', 'epicerie')],
    steps: ['Éplucher et couper les pommes.', 'Les cuire 20 min à feu doux avec le sucre, la cannelle et un fond d\'eau.', 'Écraser ou mixer.'],
  },
];
