// Recettes de départ, 2ᵉ série (ajoutée aux foyers existants via seedVersion 2).
// Mêmes noms d'ingrédients que la 1ʳᵉ série pour que la liste de courses les cumule.

const i = (name, qty, unit, aisle) => ({ name, qty, unit, aisle });

export const SEED_VERSION = 2;

export const SEED_RECIPES_V2 = [
  // ─── Plats ───────────────────────────────────────────────────────────────
  {
    name: 'Blanquette de veau', category: 'Plat', time: 120, veg: false, servings: 4,
    ingredients: [i('Veau à blanquette', 1, 'kg', 'viande'), i('Carottes', 3, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Champignons de Paris', 250, 'g', 'fruits'), i('Bouillon cube', 1, '', 'epicerie'), i('Crème fraîche', 20, 'cl', 'frais'), i('Farine', 40, 'g', 'sucre'), i('Beurre', 40, 'g', 'frais'), i('Citron', 1, '', 'fruits'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Couvrir la viande d\'eau froide avec le bouillon, l\'oignon et les carottes en rondelles, cuire 1 h 30 à frémissement.', 'Faire revenir les champignons au beurre.', 'Préparer un roux beurre-farine, le mouiller avec 50 cl de bouillon de cuisson, ajouter crème et jus de citron.', 'Remettre viande, carottes et champignons dans la sauce et servir avec le riz.'],
  },
  {
    name: 'Bœuf bourguignon', category: 'Plat', time: 180, veg: false, servings: 4,
    ingredients: [i('Bœuf à braiser', 1, 'kg', 'viande'), i('Lardons', 150, 'g', 'frais'), i('Carottes', 3, '', 'fruits'), i('Oignon', 2, '', 'fruits'), i('Champignons de Paris', 250, 'g', 'fruits'), i('Vin rouge', 75, 'cl', 'boissons'), i('Farine', 30, 'g', 'sucre'), i('Thym', 1, 'c. à café', 'epicerie'), i('Pommes de terre', 800, 'g', 'fruits')],
    steps: ['Faire dorer la viande en morceaux avec les lardons, saupoudrer de farine.', 'Ajouter oignons et carottes, mouiller avec le vin, ajouter le thym.', 'Laisser mijoter 2 h 30 à couvert, ajouter les champignons 30 min avant la fin.', 'Servir avec les pommes de terre cuites à l\'eau.'],
  },
  {
    name: 'Pot-au-feu', category: 'Plat', time: 210, veg: false, servings: 6,
    ingredients: [i('Bœuf pour pot-au-feu', 1.5, 'kg', 'viande'), i('Carottes', 6, '', 'fruits'), i('Poireaux', 3, '', 'fruits'), i('Navets', 4, '', 'fruits'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Bouquet garni', 1, '', 'fruits'), i('Moutarde', 2, 'c. à soupe', 'epicerie')],
    steps: ['Mettre la viande dans l\'eau froide avec l\'oignon et le bouquet garni, porter à ébullition et écumer.', 'Laisser cuire 2 h à petit feu.', 'Ajouter carottes, poireaux et navets, cuire 45 min, puis les pommes de terre 30 min.', 'Servir avec moutarde et gros sel.'],
  },
  {
    name: 'Poulet basquaise', category: 'Plat', time: 60, veg: false, servings: 4,
    ingredients: [i('Cuisses de poulet', 4, '', 'viande'), i('Poivrons', 3, '', 'fruits'), i('Tomates', 4, '', 'fruits'), i('Oignon', 2, '', 'fruits'), i('Ail', 3, 'gousse', 'fruits'), i('Piment d\'Espelette', 1, 'pincée', 'epicerie'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire dorer les cuisses de poulet dans l\'huile, réserver.', 'Faire revenir oignons, ail et poivrons en lanières.', 'Ajouter les tomates en morceaux, le piment et le poulet, mijoter 40 min.', 'Servir avec le riz.'],
  },
  {
    name: 'Poulet curry coco', category: 'Plat', time: 35, veg: false, servings: 4,
    ingredients: [i('Blancs de poulet', 4, '', 'viande'), i('Lait de coco', 40, 'cl', 'epicerie'), i('Oignon', 1, '', 'fruits'), i('Curry', 2, 'c. à soupe', 'epicerie'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Couper le poulet en dés et le faire dorer avec l\'oignon émincé.', 'Ajouter le curry, puis les tomates et le lait de coco.', 'Laisser mijoter 20 min et servir avec le riz.'],
  },
  {
    name: 'Tajine de poulet citrons olives', category: 'Plat', time: 75, veg: false, servings: 4,
    ingredients: [i('Cuisses de poulet', 4, '', 'viande'), i('Citrons confits', 2, '', 'epicerie'), i('Olives vertes', 150, 'g', 'epicerie'), i('Oignon', 2, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i('Gingembre moulu', 1, 'c. à café', 'epicerie'), i('Curcuma', 1, 'c. à café', 'epicerie'), i('Coriandre', 1, 'botte', 'fruits'), i('Semoule', 300, 'g', 'epicerie')],
    steps: ['Faire dorer le poulet avec oignons, ail et épices.', 'Ajouter un verre d\'eau, couvrir et cuire 45 min.', 'Ajouter citrons confits en quartiers et olives, cuire encore 15 min.', 'Parsemer de coriandre et servir avec la semoule.'],
  },
  {
    name: 'Couscous', category: 'Plat', time: 90, veg: false, servings: 6,
    ingredients: [i('Cuisses de poulet', 6, '', 'viande'), i('Merguez', 6, '', 'viande'), i('Semoule', 500, 'g', 'epicerie'), i('Carottes', 4, '', 'fruits'), i('Courgettes', 2, '', 'fruits'), i('Navets', 2, '', 'fruits'), i('Pois chiches', 1, 'boîte', 'epicerie'), i('Oignon', 2, '', 'fruits'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Ras el hanout', 1, 'c. à soupe', 'epicerie')],
    steps: ['Faire dorer le poulet avec les oignons et le ras el hanout.', 'Ajouter tomates, carottes et navets, couvrir d\'eau et cuire 40 min.', 'Ajouter courgettes et pois chiches, cuire 20 min ; griller les merguez à part.', 'Préparer la semoule et servir avec le bouillon, les légumes et les viandes.'],
  },
  {
    name: 'Saucisses aux lentilles', category: 'Plat', time: 50, veg: false, servings: 4,
    ingredients: [i('Saucisses fumées', 4, '', 'viande'), i('Lentilles vertes', 300, 'g', 'epicerie'), i('Carottes', 2, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Lardons', 100, 'g', 'frais'), i('Thym', 1, 'c. à café', 'epicerie')],
    steps: ['Faire revenir oignon et lardons.', 'Ajouter lentilles, carottes en rondelles et thym, couvrir d\'eau.', 'Poser les saucisses dessus et cuire 35 min à petit feu.'],
  },
  {
    name: 'Rôti de porc à la moutarde', category: 'Plat', time: 75, veg: false, servings: 4,
    ingredients: [i('Rôti de porc', 1, 'kg', 'viande'), i('Moutarde', 3, 'c. à soupe', 'epicerie'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Oignon', 2, '', 'fruits'), i('Thym', 1, 'c. à café', 'epicerie'), i("Huile d'olive", 2, 'c. à soupe', 'epicerie')],
    steps: ['Préchauffer le four à 180 °C.', 'Badigeonner le rôti de moutarde, le poser dans un plat entouré des pommes de terre et oignons en quartiers.', 'Arroser d\'huile, parsemer de thym et cuire 1 h en arrosant.'],
  },
  {
    name: 'Cordon bleu, petits pois carottes', category: 'Plat', time: 20, veg: false, servings: 4,
    ingredients: [i('Cordons bleus', 4, '', 'frais'), i('Petits pois carottes', 2, 'boîte', 'epicerie'), i('Beurre', 20, 'g', 'frais')],
    steps: ['Cuire les cordons bleus à la poêle 5 min de chaque côté.', 'Réchauffer les petits pois carottes avec le beurre.', 'Servir aussitôt.'],
  },
  {
    name: 'Escalopes panées et pâtes', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Escalopes de dinde', 4, '', 'viande'), i('Chapelure', 100, 'g', 'epicerie'), i('Œufs', 2, '', 'frais'), i('Farine', 50, 'g', 'sucre'), i('Pâtes', 400, 'g', 'epicerie'), i('Citron', 1, '', 'fruits'), i('Huile', 4, 'c. à soupe', 'epicerie')],
    steps: ['Passer les escalopes dans la farine, l\'œuf battu puis la chapelure.', 'Les cuire à la poêle dans l\'huile 4 min de chaque côté.', 'Cuire les pâtes et servir avec un quartier de citron.'],
  },
  {
    name: 'Burgers maison', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Pains à burger', 4, '', 'boulangerie'), i('Steaks hachés', 4, '', 'viande'), i('Cheddar', 4, 'tranche', 'frais'), i('Tomates', 2, '', 'fruits'), i('Salade verte', 1, '', 'fruits'), i('Oignon rouge', 1, '', 'fruits'), i('Frites surgelées', 750, 'g', 'surgeles')],
    steps: ['Cuire les frites au four selon le paquet.', 'Cuire les steaks, poser le cheddar dessus en fin de cuisson.', 'Toaster les pains et garnir de salade, tomate, oignon et steak.'],
  },
  {
    name: 'Quiche aux poireaux', category: 'Plat', time: 55, veg: true, servings: 4,
    ingredients: [i('Pâte brisée', 1, '', 'frais'), i('Poireaux', 3, '', 'fruits'), i('Œufs', 3, '', 'frais'), i('Crème fraîche', 20, 'cl', 'frais'), i('Lait', 10, 'cl', 'frais'), i('Gruyère râpé', 80, 'g', 'frais'), i('Beurre', 20, 'g', 'frais')],
    steps: ['Émincer les poireaux et les faire fondre 15 min au beurre.', 'Battre œufs, crème et lait, saler, poivrer.', 'Garnir la pâte de poireaux, verser l\'appareil, parsemer de gruyère et cuire 35 min à 180 °C.'],
  },
  {
    name: 'Croziflette', category: 'Plat', time: 40, veg: false, servings: 4,
    ingredients: [i('Crozets', 400, 'g', 'epicerie'), i('Reblochon', 1, '', 'frais'), i('Lardons', 200, 'g', 'frais'), i('Oignon', 2, '', 'fruits'), i('Crème fraîche', 20, 'cl', 'frais')],
    steps: ['Cuire les crozets 15 min dans l\'eau salée.', 'Faire revenir oignons et lardons, mélanger avec les crozets et la crème.', 'Verser dans un plat, couvrir de reblochon coupé en deux et gratiner 15 min à 200 °C.'],
  },
  {
    name: 'Endives au jambon', category: 'Plat', time: 60, veg: false, servings: 4,
    ingredients: [i('Endives', 8, '', 'fruits'), i('Jambon', 8, 'tranche', 'frais'), i('Beurre', 40, 'g', 'frais'), i('Farine', 40, 'g', 'sucre'), i('Lait', 50, 'cl', 'frais'), i('Gruyère râpé', 100, 'g', 'frais'), i('Muscade', 1, 'pincée', 'epicerie')],
    steps: ['Cuire les endives 20 min à la vapeur, bien les égoutter.', 'Préparer une béchamel avec beurre, farine, lait et muscade.', 'Rouler chaque endive dans une tranche de jambon, napper de béchamel et de gruyère.', 'Gratiner 20 min à 200 °C.'],
  },
  {
    name: 'Gratin de pâtes au jambon', category: 'Plat', time: 35, veg: false, servings: 4,
    ingredients: [i('Pâtes', 400, 'g', 'epicerie'), i('Dés de jambon', 200, 'g', 'frais'), i('Crème fraîche', 20, 'cl', 'frais'), i('Lait', 20, 'cl', 'frais'), i('Gruyère râpé', 120, 'g', 'frais')],
    steps: ['Cuire les pâtes un peu fermes.', 'Les mélanger avec le jambon, la crème, le lait et la moitié du gruyère.', 'Verser dans un plat, couvrir du reste de gruyère et gratiner 15 min à 200 °C.'],
  },
  {
    name: 'Paupiettes et purée', category: 'Plat', time: 60, veg: false, servings: 4,
    ingredients: [i('Paupiettes de veau', 4, '', 'viande'), i('Oignon', 1, '', 'fruits'), i('Carottes', 2, '', 'fruits'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Lait', 20, 'cl', 'frais'), i('Beurre', 40, 'g', 'frais')],
    steps: ['Faire dorer les paupiettes, ajouter oignon et carottes émincés.', 'Ajouter les tomates et un verre d\'eau, couvrir et mijoter 45 min.', 'Cuire les pommes de terre et les écraser avec le lait chaud et le beurre.'],
  },
  {
    name: 'Boulettes sauce tomate et spaghetti', category: 'Plat', time: 45, veg: false, servings: 4,
    ingredients: [i('Bœuf haché', 500, 'g', 'viande'), i('Œufs', 1, '', 'frais'), i('Chapelure', 50, 'g', 'epicerie'), i('Oignon', 1, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i('Coulis de tomate', 500, 'g', 'epicerie'), i('Spaghetti', 400, 'g', 'epicerie'), i('Parmesan', 40, 'g', 'frais')],
    steps: ['Mélanger viande, œuf, chapelure, ail et la moitié de l\'oignon haché ; former des boulettes.', 'Les faire dorer, ajouter le reste d\'oignon et le coulis, mijoter 20 min.', 'Servir sur les spaghetti avec le parmesan.'],
  },
  {
    name: 'Porc au caramel', category: 'Plat', time: 50, veg: false, servings: 4,
    ingredients: [i('Échine de porc', 800, 'g', 'viande'), i('Sucre', 60, 'g', 'sucre'), i('Sauce soja', 4, 'c. à soupe', 'epicerie'), i('Oignon', 2, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire un caramel blond avec le sucre et 2 c. à soupe d\'eau.', 'Ajouter le porc en cubes, les oignons et l\'ail, bien enrober.', 'Verser la sauce soja et un verre d\'eau, mijoter 35 min jusqu\'à ce que la sauce nappe.', 'Servir avec le riz.'],
  },
  {
    name: 'Poulet teriyaki', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Blancs de poulet', 4, '', 'viande'), i('Sauce soja', 5, 'c. à soupe', 'epicerie'), i('Miel', 2, 'c. à soupe', 'sucre'), i('Gingembre moulu', 1, 'c. à café', 'epicerie'), i('Ail', 1, 'gousse', 'fruits'), i('Graines de sésame', 1, 'c. à soupe', 'epicerie'), i('Brocoli', 1, '', 'fruits'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Mélanger sauce soja, miel, gingembre et ail.', 'Faire dorer le poulet en lanières, verser la sauce et laisser caraméliser.', 'Cuire le riz et le brocoli à la vapeur, parsemer de sésame.'],
  },
  {
    name: 'Bœuf aux oignons', category: 'Plat', time: 25, veg: false, servings: 4,
    ingredients: [i('Rumsteck', 600, 'g', 'viande'), i('Oignon', 3, '', 'fruits'), i('Sauce soja', 4, 'c. à soupe', 'epicerie'), i('Maïzena', 1, 'c. à soupe', 'epicerie'), i('Huile', 2, 'c. à soupe', 'epicerie'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Émincer finement le bœuf et l\'enrober de maïzena et de la moitié de la sauce soja.', 'Faire sauter les oignons émincés à feu vif, réserver.', 'Saisir la viande 2 min, remettre les oignons et le reste de sauce soja.', 'Servir avec le riz.'],
  },
  {
    name: 'Tacos de bœuf', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Tortillas', 8, '', 'epicerie'), i('Bœuf haché', 500, 'g', 'viande'), i('Épices fajitas', 1, 'sachet', 'epicerie'), i('Tomates', 2, '', 'fruits'), i('Salade verte', 1, '', 'fruits'), i('Cheddar râpé', 100, 'g', 'frais'), i('Avocats', 2, '', 'fruits'), i('Crème fraîche', 20, 'cl', 'frais')],
    steps: ['Faire revenir le bœuf avec les épices et un peu d\'eau.', 'Couper tomates, salade et avocats.', 'Chauffer les tortillas et garnir chacun à table.'],
  },
  {
    name: 'Saucisse-purée', category: 'Plat', time: 40, veg: false, servings: 4,
    ingredients: [i('Saucisses de Toulouse', 4, '', 'viande'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Lait', 25, 'cl', 'frais'), i('Beurre', 50, 'g', 'frais'), i('Oignon', 1, '', 'fruits')],
    steps: ['Cuire les pommes de terre à l\'eau 25 min.', 'Cuire les saucisses à la poêle avec l\'oignon émincé.', 'Écraser les pommes de terre avec le lait chaud et le beurre.'],
  },
  {
    name: 'Poulet et légumes rôtis au four', category: 'Plat', time: 60, veg: false, servings: 4,
    ingredients: [i('Cuisses de poulet', 4, '', 'viande'), i('Pommes de terre', 800, 'g', 'fruits'), i('Courgettes', 2, '', 'fruits'), i('Poivrons', 2, '', 'fruits'), i('Oignon', 2, '', 'fruits'), i('Herbes de Provence', 1, 'c. à soupe', 'epicerie'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie')],
    steps: ['Préchauffer le four à 200 °C.', 'Couper les légumes en morceaux, les mettre dans un grand plat avec l\'huile et les herbes.', 'Poser les cuisses dessus, saler, poivrer et cuire 50 min.'],
  },
  {
    name: 'Lasagnes épinards-ricotta', category: 'Plat', time: 70, veg: true, servings: 6,
    ingredients: [i('Feuilles de lasagnes', 250, 'g', 'epicerie'), i('Épinards surgelés', 600, 'g', 'surgeles'), i('Ricotta', 250, 'g', 'frais'), i('Coulis de tomate', 500, 'g', 'epicerie'), i('Mozzarella', 1, '', 'frais'), i('Parmesan', 50, 'g', 'frais'), i('Ail', 1, 'gousse', 'fruits')],
    steps: ['Faire décongeler les épinards à la poêle avec l\'ail, puis les mélanger à la ricotta.', 'Alterner dans un plat coulis, feuilles de lasagnes et mélange épinards-ricotta.', 'Finir par du coulis, la mozzarella et le parmesan, cuire 40 min à 180 °C.'],
  },
  {
    name: 'Moussaka', category: 'Plat', time: 90, veg: false, servings: 6,
    ingredients: [i('Aubergines', 3, '', 'fruits'), i('Bœuf haché', 500, 'g', 'viande'), i('Oignon', 1, '', 'fruits'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Lait', 50, 'cl', 'frais'), i('Beurre', 40, 'g', 'frais'), i('Farine', 40, 'g', 'sucre'), i('Gruyère râpé', 60, 'g', 'frais'), i('Cannelle', 1, 'pincée', 'epicerie'), i("Huile d'olive", 4, 'c. à soupe', 'epicerie')],
    steps: ['Couper les aubergines en tranches, les badigeonner d\'huile et les rôtir 20 min à 200 °C.', 'Faire revenir oignon et viande, ajouter tomates et cannelle, mijoter 15 min.', 'Préparer une béchamel avec beurre, farine et lait.', 'Alterner aubergines et viande, couvrir de béchamel et de gruyère, cuire 35 min à 180 °C.'],
  },
  {
    name: 'Gratin de courgettes', category: 'Plat', time: 50, veg: true, servings: 4,
    ingredients: [i('Courgettes', 4, '', 'fruits'), i('Œufs', 3, '', 'frais'), i('Crème fraîche', 20, 'cl', 'frais'), i('Gruyère râpé', 100, 'g', 'frais'), i('Ail', 1, 'gousse', 'fruits'), i("Huile d'olive", 2, 'c. à soupe', 'epicerie')],
    steps: ['Couper les courgettes en rondelles et les faire revenir 10 min avec l\'ail.', 'Battre œufs et crème, saler, poivrer.', 'Mettre les courgettes dans un plat, verser l\'appareil, parsemer de gruyère et cuire 30 min à 180 °C.'],
  },
  {
    name: 'Risotto aux champignons', category: 'Plat', time: 40, veg: true, servings: 4,
    ingredients: [i('Riz arborio', 300, 'g', 'epicerie'), i('Champignons de Paris', 400, 'g', 'fruits'), i('Échalote', 2, '', 'fruits'), i('Bouillon cube', 2, '', 'epicerie'), i('Vin blanc', 10, 'cl', 'boissons'), i('Parmesan', 60, 'g', 'frais'), i('Beurre', 30, 'g', 'frais')],
    steps: ['Préparer 1 l de bouillon chaud.', 'Faire revenir échalotes et champignons, ajouter le riz et le nacrer 2 min.', 'Déglacer au vin blanc puis ajouter le bouillon louche par louche en remuant (18 min).', 'Hors du feu, ajouter beurre et parmesan.'],
  },
  {
    name: 'Pâtes au pesto', category: 'Plat', time: 15, veg: true, servings: 4,
    ingredients: [i('Pâtes', 400, 'g', 'epicerie'), i('Pesto', 1, 'pot', 'epicerie'), i('Tomates cerises', 250, 'g', 'fruits'), i('Parmesan', 40, 'g', 'frais')],
    steps: ['Cuire les pâtes.', 'Les mélanger avec le pesto et les tomates cerises coupées en deux.', 'Servir avec le parmesan.'],
  },
  {
    name: 'Tagliatelles au saumon', category: 'Plat', time: 25, veg: false, servings: 4,
    ingredients: [i('Tagliatelles', 400, 'g', 'epicerie'), i('Saumon fumé', 150, 'g', 'frais'), i('Crème fraîche', 25, 'cl', 'frais'), i('Citron', 1, '', 'fruits'), i('Aneth', 1, 'botte', 'fruits')],
    steps: ['Cuire les tagliatelles.', 'Chauffer la crème avec le zeste de citron et l\'aneth ciselé.', 'Ajouter le saumon en lanières hors du feu et mélanger aux pâtes.'],
  },
  {
    name: 'One-pot pasta tomate-basilic', category: 'Plat', time: 20, veg: true, servings: 4,
    ingredients: [i('Pâtes', 400, 'g', 'epicerie'), i('Tomates cerises', 250, 'g', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i('Basilic', 1, 'botte', 'fruits'), i('Bouillon cube', 1, '', 'epicerie'), i('Mozzarella', 1, '', 'frais')],
    steps: ['Mettre pâtes, tomates, oignon émincé, ail, bouillon émietté et 1 l d\'eau dans une grande casserole.', 'Cuire 12 min en remuant souvent jusqu\'à absorption du liquide.', 'Ajouter le basilic et la mozzarella en morceaux.'],
  },
  {
    name: 'Penne all\'arrabbiata', category: 'Plat', time: 25, veg: true, servings: 4,
    ingredients: [i('Penne', 400, 'g', 'epicerie'), i('Tomates concassées', 2, 'boîte', 'epicerie'), i('Ail', 3, 'gousse', 'fruits'), i('Piment de Cayenne', 1, 'pincée', 'epicerie'), i('Persil', 1, 'botte', 'fruits'), i('Parmesan', 40, 'g', 'frais'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie')],
    steps: ['Faire revenir l\'ail dans l\'huile avec le piment.', 'Ajouter les tomates et mijoter 15 min.', 'Mélanger avec les penne cuites, parsemer de persil et de parmesan.'],
  },
  {
    name: 'Mac and cheese', category: 'Plat', time: 35, veg: true, servings: 4,
    ingredients: [i('Macaronis', 400, 'g', 'epicerie'), i('Cheddar râpé', 200, 'g', 'frais'), i('Lait', 50, 'cl', 'frais'), i('Beurre', 40, 'g', 'frais'), i('Farine', 40, 'g', 'sucre')],
    steps: ['Cuire les macaronis.', 'Préparer une béchamel avec beurre, farine et lait, y faire fondre les trois quarts du cheddar.', 'Mélanger aux pâtes, couvrir du reste de cheddar et gratiner 10 min.'],
  },
  {
    name: 'Dahl de lentilles corail', category: 'Plat', time: 35, veg: true, servings: 4,
    ingredients: [i('Lentilles corail', 300, 'g', 'epicerie'), i('Lait de coco', 40, 'cl', 'epicerie'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Oignon', 1, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i('Curry', 1, 'c. à soupe', 'epicerie'), i('Coriandre', 1, 'botte', 'fruits'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire revenir oignon, ail et curry.', 'Ajouter lentilles rincées, tomates, lait de coco et 50 cl d\'eau.', 'Cuire 20 min en remuant, parsemer de coriandre et servir avec le riz.'],
  },
  {
    name: 'Chili sin carne', category: 'Plat', time: 45, veg: true, servings: 4,
    ingredients: [i('Haricots rouges', 2, 'boîte', 'epicerie'), i('Maïs', 1, 'boîte', 'epicerie'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Oignon', 2, '', 'fruits'), i('Poivron', 1, '', 'fruits'), i('Épices chili', 1, 'c. à café', 'epicerie'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire revenir oignons et poivron.', 'Ajouter épices, tomates, haricots rouges et maïs égouttés.', 'Mijoter 25 min et servir avec le riz.'],
  },
  {
    name: 'Galettes complètes', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Farine de sarrasin', 250, 'g', 'epicerie'), i('Œufs', 5, '', 'frais'), i('Jambon', 4, 'tranche', 'frais'), i('Emmental râpé', 150, 'g', 'frais'), i('Beurre', 30, 'g', 'frais'), i('Salade verte', 1, '', 'fruits')],
    steps: ['Mélanger la farine, 1 œuf, une pincée de sel et 50 cl d\'eau, laisser reposer.', 'Cuire une galette beurrée, garnir d\'emmental, de jambon et casser un œuf au centre.', 'Replier les bords quand le blanc est pris et servir avec la salade.'],
  },
  {
    name: 'Tortilla espagnole', category: 'Plat', time: 45, veg: true, servings: 4,
    ingredients: [i('Œufs', 8, '', 'frais'), i('Pommes de terre', 800, 'g', 'fruits'), i('Oignon', 2, '', 'fruits'), i("Huile d'olive", 6, 'c. à soupe', 'epicerie'), i('Salade verte', 1, '', 'fruits')],
    steps: ['Cuire doucement pommes de terre en fines tranches et oignons dans l\'huile 20 min.', 'Battre les œufs, y mélanger les pommes de terre égouttées.', 'Cuire à la poêle à feu doux, retourner à l\'aide d\'une assiette et finir la cuisson.'],
  },
  {
    name: 'Shakshuka', category: 'Plat', time: 30, veg: true, servings: 4,
    ingredients: [i('Œufs', 6, '', 'frais'), i('Tomates concassées', 2, 'boîte', 'epicerie'), i('Poivrons', 2, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Ail', 2, 'gousse', 'fruits'), i('Cumin', 1, 'c. à café', 'epicerie'), i('Baguette', 1, '', 'boulangerie')],
    steps: ['Faire revenir oignon, ail et poivrons avec le cumin.', 'Ajouter les tomates et mijoter 10 min.', 'Creuser des puits, y casser les œufs, couvrir et cuire 6 min.', 'Servir avec du pain.'],
  },
  {
    name: 'Wraps poulet-crudités', category: 'Plat', time: 20, veg: false, servings: 4,
    ingredients: [i('Tortillas', 8, '', 'epicerie'), i('Blancs de poulet', 3, '', 'viande'), i('Salade verte', 1, '', 'fruits'), i('Tomates', 2, '', 'fruits'), i('Carottes', 2, '', 'fruits'), i('Fromage blanc', 200, 'g', 'frais')],
    steps: ['Cuire le poulet en lanières à la poêle.', 'Râper les carottes, couper tomates et salade.', 'Tartiner les tortillas de fromage blanc assaisonné, garnir et rouler.'],
  },
  {
    name: 'Pad thaï au poulet', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Nouilles de riz', 300, 'g', 'epicerie'), i('Blancs de poulet', 2, '', 'viande'), i('Œufs', 2, '', 'frais'), i('Pousses de soja', 200, 'g', 'fruits'), i('Cacahuètes', 50, 'g', 'epicerie'), i('Sauce soja', 3, 'c. à soupe', 'epicerie'), i('Citron vert', 2, '', 'fruits'), i('Oignons nouveaux', 3, '', 'fruits')],
    steps: ['Faire tremper les nouilles dans l\'eau chaude 10 min.', 'Faire sauter le poulet en lanières, pousser sur le côté et brouiller les œufs.', 'Ajouter nouilles, sauce soja, jus de citron vert et pousses de soja, mélanger 2 min.', 'Parsemer de cacahuètes concassées et d\'oignons nouveaux.'],
  },
  {
    name: 'Wok de légumes et tofu', category: 'Plat', time: 25, veg: true, servings: 4,
    ingredients: [i('Tofu ferme', 400, 'g', 'frais'), i('Nouilles chinoises', 250, 'g', 'epicerie'), i('Brocoli', 1, '', 'fruits'), i('Carottes', 2, '', 'fruits'), i('Poivron', 1, '', 'fruits'), i('Sauce soja', 4, 'c. à soupe', 'epicerie'), i('Gingembre moulu', 1, 'c. à café', 'epicerie'), i('Huile', 2, 'c. à soupe', 'epicerie')],
    steps: ['Faire dorer le tofu en dés dans l\'huile, réserver.', 'Faire sauter les légumes en morceaux à feu vif 6 min.', 'Ajouter nouilles cuites, tofu, sauce soja et gingembre.'],
  },
  {
    name: 'Curry vert de crevettes', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Crevettes décortiquées', 400, 'g', 'surgeles'), i('Pâte de curry vert', 2, 'c. à soupe', 'epicerie'), i('Lait de coco', 40, 'cl', 'epicerie'), i('Courgettes', 1, '', 'fruits'), i('Poivron', 1, '', 'fruits'), i('Basilic', 1, 'botte', 'fruits'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire revenir la pâte de curry 1 min, ajouter le lait de coco.', 'Ajouter courgette et poivron en dés, cuire 10 min.', 'Ajouter les crevettes 4 min, parsemer de basilic et servir avec le riz.'],
  },
  {
    name: 'Cabillaud en papillote', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Dos de cabillaud', 4, '', 'viande'), i('Courgettes', 2, '', 'fruits'), i('Tomates cerises', 250, 'g', 'fruits'), i('Citron', 1, '', 'fruits'), i("Huile d'olive", 2, 'c. à soupe', 'epicerie'), i('Riz', 250, 'g', 'epicerie')],
    steps: ['Préchauffer le four à 200 °C.', 'Sur du papier cuisson, poser courgettes en rondelles, tomates, poisson, rondelles de citron et un filet d\'huile.', 'Fermer les papillotes et cuire 20 min ; servir avec le riz.'],
  },
  {
    name: 'Parmentier de poisson', category: 'Plat', time: 60, veg: false, servings: 4,
    ingredients: [i('Filets de poisson blanc', 600, 'g', 'viande'), i('Pommes de terre', 1, 'kg', 'fruits'), i('Lait', 30, 'cl', 'frais'), i('Beurre', 40, 'g', 'frais'), i('Échalote', 1, '', 'fruits'), i('Gruyère râpé', 60, 'g', 'frais')],
    steps: ['Cuire les pommes de terre et en faire une purée avec le lait et le beurre.', 'Pocher le poisson 8 min, l\'émietter avec l\'échalote hachée.', 'Mettre le poisson dans un plat, couvrir de purée et de gruyère, gratiner 20 min à 200 °C.'],
  },
  {
    name: 'Moules-frites', category: 'Plat', time: 30, veg: false, servings: 4,
    ingredients: [i('Moules', 2, 'kg', 'viande'), i('Échalote', 3, '', 'fruits'), i('Vin blanc', 20, 'cl', 'boissons'), i('Persil', 1, 'botte', 'fruits'), i('Beurre', 30, 'g', 'frais'), i('Frites surgelées', 1, 'kg', 'surgeles')],
    steps: ['Cuire les frites au four.', 'Faire fondre les échalotes au beurre, ajouter le vin et les moules nettoyées.', 'Couvrir et cuire 6 min à feu vif en remuant, jusqu\'à ce qu\'elles s\'ouvrent ; parsemer de persil.'],
  },
  {
    name: 'Quiche thon-tomate', category: 'Plat', time: 50, veg: false, servings: 4,
    ingredients: [i('Pâte brisée', 1, '', 'frais'), i('Thon au naturel', 2, 'boîte', 'epicerie'), i('Tomates', 3, '', 'fruits'), i('Moutarde', 2, 'c. à soupe', 'epicerie'), i('Œufs', 3, '', 'frais'), i('Crème fraîche', 20, 'cl', 'frais'), i('Gruyère râpé', 80, 'g', 'frais')],
    steps: ['Étaler la pâte dans un moule et la badigeonner de moutarde.', 'Répartir le thon émietté et les tomates en rondelles.', 'Verser œufs et crème battus, parsemer de gruyère et cuire 35 min à 180 °C.'],
  },
  {
    name: 'Paella', category: 'Plat', time: 60, veg: false, servings: 6,
    ingredients: [i('Riz', 400, 'g', 'epicerie'), i('Cuisses de poulet', 4, '', 'viande'), i('Chorizo', 150, 'g', 'frais'), i('Crevettes décortiquées', 300, 'g', 'surgeles'), i('Petits pois surgelés', 150, 'g', 'surgeles'), i('Poivron', 1, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Épices paella', 1, 'sachet', 'epicerie'), i('Bouillon cube', 1, '', 'epicerie')],
    steps: ['Faire dorer le poulet et le chorizo dans une grande poêle.', 'Ajouter oignon, poivron, tomates puis le riz et les épices.', 'Mouiller avec 1 l de bouillon et cuire 20 min sans remuer.', 'Ajouter crevettes et petits pois 5 min avant la fin.'],
  },
  {
    name: 'Gratin de chou-fleur', category: 'Plat', time: 50, veg: true, servings: 4,
    ingredients: [i('Chou-fleur', 1, '', 'fruits'), i('Lait', 50, 'cl', 'frais'), i('Beurre', 40, 'g', 'frais'), i('Farine', 40, 'g', 'sucre'), i('Gruyère râpé', 100, 'g', 'frais'), i('Muscade', 1, 'pincée', 'epicerie')],
    steps: ['Cuire les bouquets de chou-fleur 10 min à l\'eau salée.', 'Préparer une béchamel avec beurre, farine, lait et muscade.', 'Napper le chou-fleur, couvrir de gruyère et gratiner 25 min à 200 °C.'],
  },
  {
    name: 'Bœuf Stroganoff', category: 'Plat', time: 35, veg: false, servings: 4,
    ingredients: [i('Rumsteck', 600, 'g', 'viande'), i('Champignons de Paris', 250, 'g', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Crème fraîche', 20, 'cl', 'frais'), i('Paprika', 1, 'c. à café', 'epicerie'), i('Moutarde', 1, 'c. à soupe', 'epicerie'), i('Tagliatelles', 400, 'g', 'epicerie')],
    steps: ['Saisir le bœuf en lanières à feu vif, réserver.', 'Faire revenir oignon et champignons, ajouter paprika, moutarde et crème.', 'Remettre la viande 2 min et servir avec les tagliatelles.'],
  },
  {
    name: 'Poulet à la moutarde', category: 'Plat', time: 35, veg: false, servings: 4,
    ingredients: [i('Blancs de poulet', 4, '', 'viande'), i('Moutarde', 3, 'c. à soupe', 'epicerie'), i('Crème fraîche', 25, 'cl', 'frais'), i('Échalote', 2, '', 'fruits'), i('Vin blanc', 10, 'cl', 'boissons'), i('Riz', 300, 'g', 'epicerie')],
    steps: ['Faire dorer le poulet en morceaux avec les échalotes.', 'Déglacer au vin blanc, ajouter crème et moutarde.', 'Mijoter 15 min et servir avec le riz.'],
  },
  {
    name: 'Filet mignon aux champignons', category: 'Plat', time: 45, veg: false, servings: 4,
    ingredients: [i('Filet mignon de porc', 2, '', 'viande'), i('Champignons de Paris', 300, 'g', 'fruits'), i('Crème fraîche', 20, 'cl', 'frais'), i('Échalote', 2, '', 'fruits'), i('Pommes de terre grenaille', 800, 'g', 'fruits'), i("Huile d'olive", 2, 'c. à soupe', 'epicerie')],
    steps: ['Rôtir les pommes de terre grenaille 35 min à 200 °C avec l\'huile.', 'Faire dorer les filets mignons sur toutes les faces puis cuire 20 min à couvert.', 'Ajouter échalotes et champignons, puis la crème ; trancher et napper de sauce.'],
  },
  {
    name: 'Quesadillas haricots-maïs', category: 'Plat', time: 20, veg: true, servings: 4,
    ingredients: [i('Tortillas', 8, '', 'epicerie'), i('Haricots rouges', 1, 'boîte', 'epicerie'), i('Maïs', 1, 'boîte', 'epicerie'), i('Cheddar râpé', 200, 'g', 'frais'), i('Poivron', 1, '', 'fruits'), i('Salade verte', 1, '', 'fruits')],
    steps: ['Mélanger haricots, maïs et poivron en dés.', 'Garnir une tortilla de cheddar et de mélange, couvrir d\'une seconde tortilla.', 'Dorer 3 min de chaque côté à la poêle, couper en parts et servir avec la salade.'],
  },
  {
    name: 'Petit salé aux lentilles', category: 'Plat', time: 90, veg: false, servings: 4,
    ingredients: [i('Petit salé', 800, 'g', 'viande'), i('Lentilles vertes', 400, 'g', 'epicerie'), i('Carottes', 3, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Thym', 1, 'c. à café', 'epicerie')],
    steps: ['Dessaler le petit salé 1 h à 2 h dans l\'eau froide (en changeant l\'eau).', 'Le cuire 45 min dans l\'eau avec l\'oignon et le thym.', 'Ajouter lentilles et carottes, cuire encore 30 min.'],
  },

  // ─── Soupes ──────────────────────────────────────────────────────────────
  {
    name: 'Soupe à l\'oignon gratinée', category: 'Soupe', time: 50, veg: true, servings: 4,
    ingredients: [i('Oignon', 6, '', 'fruits'), i('Beurre', 40, 'g', 'frais'), i('Farine', 20, 'g', 'sucre'), i('Bouillon cube', 2, '', 'epicerie'), i('Baguette', 1, '', 'boulangerie'), i('Gruyère râpé', 120, 'g', 'frais')],
    steps: ['Faire fondre les oignons émincés 20 min au beurre jusqu\'à coloration.', 'Saupoudrer de farine, mouiller avec 1,5 l de bouillon et cuire 20 min.', 'Verser dans des bols, couvrir de tranches de pain et de gruyère, gratiner.'],
  },
  {
    name: 'Velouté de courgettes', category: 'Soupe', time: 30, veg: true, servings: 4,
    ingredients: [i('Courgettes', 4, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Fromage frais', 150, 'g', 'frais'), i('Bouillon cube', 1, '', 'epicerie')],
    steps: ['Faire revenir l\'oignon, ajouter les courgettes en morceaux.', 'Couvrir d\'eau avec le bouillon et cuire 20 min.', 'Mixer avec le fromage frais.'],
  },
  {
    name: 'Soupe poireaux-pommes de terre', category: 'Soupe', time: 40, veg: true, servings: 4,
    ingredients: [i('Poireaux', 3, '', 'fruits'), i('Pommes de terre', 500, 'g', 'fruits'), i('Bouillon cube', 1, '', 'epicerie'), i('Crème fraîche', 10, 'cl', 'frais'), i('Beurre', 20, 'g', 'frais')],
    steps: ['Faire fondre les poireaux émincés au beurre.', 'Ajouter les pommes de terre en dés, 1,2 l d\'eau et le bouillon, cuire 25 min.', 'Mixer et ajouter la crème.'],
  },
  {
    name: 'Soupe de lentilles corail', category: 'Soupe', time: 30, veg: true, servings: 4,
    ingredients: [i('Lentilles corail', 200, 'g', 'epicerie'), i('Carottes', 2, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Lait de coco', 20, 'cl', 'epicerie'), i('Cumin', 1, 'c. à café', 'epicerie'), i('Bouillon cube', 1, '', 'epicerie')],
    steps: ['Faire revenir l\'oignon et les carottes avec le cumin.', 'Ajouter les lentilles, 1 l d\'eau et le bouillon, cuire 20 min.', 'Mixer avec le lait de coco.'],
  },
  {
    name: 'Minestrone', category: 'Soupe', time: 45, veg: true, servings: 4,
    ingredients: [i('Carottes', 2, '', 'fruits'), i('Courgettes', 1, '', 'fruits'), i('Haricots blancs', 1, 'boîte', 'epicerie'), i('Tomates concassées', 1, 'boîte', 'epicerie'), i('Petites pâtes', 100, 'g', 'epicerie'), i('Oignon', 1, '', 'fruits'), i('Bouillon cube', 1, '', 'epicerie'), i('Parmesan', 40, 'g', 'frais')],
    steps: ['Faire revenir oignon, carottes et courgette en dés.', 'Ajouter tomates, 1 l d\'eau et le bouillon, cuire 20 min.', 'Ajouter haricots et petites pâtes, cuire 10 min ; servir avec le parmesan.'],
  },
  {
    name: 'Velouté de carottes au cumin', category: 'Soupe', time: 35, veg: true, servings: 4,
    ingredients: [i('Carottes', 8, '', 'fruits'), i('Pommes de terre', 1, '', 'fruits'), i('Oignon', 1, '', 'fruits'), i('Cumin', 1, 'c. à café', 'epicerie'), i('Bouillon cube', 1, '', 'epicerie'), i('Crème fraîche', 10, 'cl', 'frais')],
    steps: ['Faire revenir l\'oignon avec le cumin.', 'Ajouter carottes et pomme de terre en morceaux, couvrir d\'eau avec le bouillon, cuire 25 min.', 'Mixer avec la crème.'],
  },
  {
    name: 'Gaspacho', category: 'Soupe', time: 15, veg: true, servings: 4,
    ingredients: [i('Tomates', 6, '', 'fruits'), i('Concombre', 1, '', 'fruits'), i('Poivron', 1, '', 'fruits'), i('Ail', 1, 'gousse', 'fruits'), i("Huile d'olive", 4, 'c. à soupe', 'epicerie'), i('Vinaigre', 1, 'c. à soupe', 'epicerie')],
    steps: ['Couper tous les légumes en morceaux.', 'Mixer finement avec l\'huile, le vinaigre, sel et poivre.', 'Réserver au frais au moins 1 h.'],
  },
  {
    name: 'Velouté de champignons', category: 'Soupe', time: 30, veg: true, servings: 4,
    ingredients: [i('Champignons de Paris', 500, 'g', 'fruits'), i('Échalote', 2, '', 'fruits'), i('Pommes de terre', 1, '', 'fruits'), i('Bouillon cube', 1, '', 'epicerie'), i('Crème fraîche', 20, 'cl', 'frais'), i('Beurre', 20, 'g', 'frais')],
    steps: ['Faire revenir échalotes et champignons au beurre.', 'Ajouter la pomme de terre en dés, 80 cl d\'eau et le bouillon, cuire 20 min.', 'Mixer avec la crème.'],
  },

  // ─── Entrées ─────────────────────────────────────────────────────────────
  {
    name: 'Salade César', category: 'Entrée', time: 25, veg: false, servings: 4,
    ingredients: [i('Salade romaine', 2, '', 'fruits'), i('Blancs de poulet', 2, '', 'viande'), i('Parmesan', 50, 'g', 'frais'), i('Croûtons', 1, 'sachet', 'epicerie'), i('Sauce César', 1, 'pot', 'epicerie')],
    steps: ['Cuire le poulet à la poêle et le couper en lanières.', 'Laver et couper la romaine.', 'Mélanger avec la sauce, ajouter poulet, croûtons et copeaux de parmesan.'],
  },
  {
    name: 'Salade de pâtes', category: 'Entrée', time: 20, veg: true, servings: 4,
    ingredients: [i('Pâtes', 300, 'g', 'epicerie'), i('Tomates cerises', 250, 'g', 'fruits'), i('Mozzarella', 1, '', 'frais'), i('Olives noires', 80, 'g', 'epicerie'), i('Basilic', 1, 'botte', 'fruits'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie')],
    steps: ['Cuire les pâtes, les rafraîchir.', 'Ajouter tomates, mozzarella en dés, olives et basilic.', 'Assaisonner d\'huile, sel et poivre.'],
  },
  {
    name: 'Salade de riz', category: 'Entrée', time: 25, veg: false, servings: 4,
    ingredients: [i('Riz', 200, 'g', 'epicerie'), i('Thon au naturel', 1, 'boîte', 'epicerie'), i('Maïs', 1, 'boîte', 'epicerie'), i('Tomates', 2, '', 'fruits'), i('Œufs', 2, '', 'frais'), i('Vinaigre', 2, 'c. à soupe', 'epicerie'), i('Huile', 4, 'c. à soupe', 'epicerie')],
    steps: ['Cuire le riz et les œufs (10 min), refroidir.', 'Mélanger riz, thon, maïs, tomates en dés et œufs en quartiers.', 'Assaisonner avec une vinaigrette.'],
  },
  {
    name: 'Carottes râpées', category: 'Entrée', time: 10, veg: true, servings: 4,
    ingredients: [i('Carottes', 6, '', 'fruits'), i('Citron', 1, '', 'fruits'), i('Persil', 1, 'botte', 'fruits'), i('Huile', 3, 'c. à soupe', 'epicerie')],
    steps: ['Éplucher et râper les carottes.', 'Assaisonner avec jus de citron, huile, sel, poivre et persil ciselé.'],
  },
  {
    name: 'Œufs mimosa', category: 'Entrée', time: 20, veg: true, servings: 4,
    ingredients: [i('Œufs', 6, '', 'frais'), i('Mayonnaise', 4, 'c. à soupe', 'epicerie'), i('Ciboulette', 1, 'botte', 'fruits'), i('Salade verte', 1, '', 'fruits')],
    steps: ['Cuire les œufs 10 min, les écaler et les couper en deux.', 'Écraser les jaunes avec la mayonnaise et la ciboulette.', 'Garnir les blancs et servir sur la salade.'],
  },
  {
    name: 'Tomate-mozzarella', category: 'Entrée', time: 10, veg: true, servings: 4,
    ingredients: [i('Tomates', 4, '', 'fruits'), i('Mozzarella', 2, '', 'frais'), i('Basilic', 1, 'botte', 'fruits'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie')],
    steps: ['Couper tomates et mozzarella en tranches.', 'Les alterner sur un plat avec le basilic.', 'Arroser d\'huile, saler, poivrer.'],
  },
  {
    name: 'Salade de chèvre chaud', category: 'Entrée', time: 20, veg: true, servings: 4,
    ingredients: [i('Bûche de chèvre', 1, '', 'frais'), i('Baguette', 1, '', 'boulangerie'), i('Salade verte', 1, '', 'fruits'), i('Miel', 2, 'c. à soupe', 'sucre'), i('Noix', 50, 'g', 'epicerie')],
    steps: ['Poser une rondelle de chèvre sur chaque tranche de pain, ajouter un filet de miel.', 'Passer 5 min sous le gril du four.', 'Servir sur la salade avec les noix et une vinaigrette.'],
  },
  {
    name: 'Houmous et crudités', category: 'Entrée', time: 15, veg: true, servings: 4,
    ingredients: [i('Pois chiches', 1, 'boîte', 'epicerie'), i('Tahini', 2, 'c. à soupe', 'epicerie'), i('Citron', 1, '', 'fruits'), i('Ail', 1, 'gousse', 'fruits'), i('Carottes', 3, '', 'fruits'), i('Concombre', 1, '', 'fruits'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie')],
    steps: ['Mixer pois chiches égouttés, tahini, jus de citron, ail et huile avec un peu d\'eau.', 'Couper carottes et concombre en bâtonnets.', 'Servir le houmous avec les crudités.'],
  },
  {
    name: 'Melon et jambon cru', category: 'Entrée', time: 10, veg: false, servings: 4,
    ingredients: [i('Melon', 2, '', 'fruits'), i('Jambon cru', 8, 'tranche', 'frais')],
    steps: ['Couper les melons en tranches et retirer les pépins.', 'Servir avec le jambon cru.'],
  },
  {
    name: 'Salade grecque', category: 'Entrée', time: 15, veg: true, servings: 4,
    ingredients: [i('Tomates', 4, '', 'fruits'), i('Concombre', 1, '', 'fruits'), i('Feta', 200, 'g', 'frais'), i('Olives noires', 80, 'g', 'epicerie'), i('Oignon rouge', 1, '', 'fruits'), i("Huile d'olive", 3, 'c. à soupe', 'epicerie')],
    steps: ['Couper tomates, concombre et oignon.', 'Ajouter la feta en dés et les olives.', 'Arroser d\'huile, ajouter origan, sel et poivre.'],
  },
  {
    name: 'Salade piémontaise', category: 'Entrée', time: 30, veg: false, servings: 4,
    ingredients: [i('Pommes de terre', 600, 'g', 'fruits'), i('Jambon', 3, 'tranche', 'frais'), i('Œufs', 3, '', 'frais'), i('Tomates', 2, '', 'fruits'), i('Cornichons', 1, 'pot', 'epicerie'), i('Mayonnaise', 4, 'c. à soupe', 'epicerie')],
    steps: ['Cuire les pommes de terre et les œufs, laisser refroidir.', 'Couper pommes de terre, jambon, œufs, tomates et cornichons en dés.', 'Mélanger avec la mayonnaise.'],
  },

  // ─── Desserts ────────────────────────────────────────────────────────────
  {
    name: 'Tarte aux pommes', category: 'Dessert', time: 50, veg: true, servings: 6,
    ingredients: [i('Pâte brisée', 1, '', 'frais'), i('Pommes', 5, '', 'fruits'), i('Sucre', 50, 'g', 'sucre'), i('Beurre', 20, 'g', 'frais'), i('Cannelle', 1, 'pincée', 'epicerie')],
    steps: ['Étaler la pâte dans un moule.', 'Disposer les pommes en fines lamelles en rosace.', 'Saupoudrer de sucre et cannelle, parsemer de beurre et cuire 35 min à 200 °C.'],
  },
  {
    name: 'Crumble aux pommes', category: 'Dessert', time: 45, veg: true, servings: 6,
    ingredients: [i('Pommes', 6, '', 'fruits'), i('Farine', 150, 'g', 'sucre'), i('Sucre', 120, 'g', 'sucre'), i('Beurre', 100, 'g', 'frais'), i('Cannelle', 1, 'c. à café', 'epicerie')],
    steps: ['Couper les pommes en dés dans un plat, saupoudrer de cannelle et d\'un peu de sucre.', 'Sabler du bout des doigts farine, sucre et beurre froid.', 'Recouvrir les pommes et cuire 30 min à 180 °C.'],
  },
  {
    name: 'Riz au lait', category: 'Dessert', time: 50, veg: true, servings: 6,
    ingredients: [i('Riz rond', 150, 'g', 'epicerie'), i('Lait', 1, 'l', 'frais'), i('Sucre', 80, 'g', 'sucre'), i('Sucre vanillé', 1, 'sachet', 'sucre')],
    steps: ['Porter le lait à ébullition avec les sucres.', 'Ajouter le riz et cuire 40 min à feu très doux en remuant souvent.', 'Servir tiède ou froid.'],
  },
  {
    name: 'Gâteau au chocolat', category: 'Dessert', time: 40, veg: true, servings: 6,
    ingredients: [i('Chocolat noir', 200, 'g', 'sucre'), i('Beurre', 150, 'g', 'frais'), i('Sucre', 120, 'g', 'sucre'), i('Œufs', 4, '', 'frais'), i('Farine', 50, 'g', 'sucre')],
    steps: ['Faire fondre le chocolat avec le beurre.', 'Battre les œufs avec le sucre, ajouter le chocolat puis la farine.', 'Cuire 22 min à 180 °C dans un moule beurré : le cœur doit rester fondant.'],
  },
  {
    name: 'Clafoutis aux cerises', category: 'Dessert', time: 50, veg: true, servings: 6,
    ingredients: [i('Cerises', 500, 'g', 'fruits'), i('Œufs', 3, '', 'frais'), i('Farine', 80, 'g', 'sucre'), i('Sucre', 80, 'g', 'sucre'), i('Lait', 30, 'cl', 'frais'), i('Beurre', 20, 'g', 'frais')],
    steps: ['Beurrer un plat et y répartir les cerises.', 'Mélanger œufs, sucre, farine puis le lait.', 'Verser sur les cerises et cuire 35 min à 180 °C.'],
  },
  {
    name: 'Panna cotta coulis de fruits rouges', category: 'Dessert', time: 20, veg: true, servings: 6,
    ingredients: [i('Crème liquide', 50, 'cl', 'frais'), i('Sucre', 60, 'g', 'sucre'), i('Feuilles de gélatine', 3, '', 'sucre'), i('Fruits rouges surgelés', 300, 'g', 'surgeles')],
    steps: ['Ramollir la gélatine dans l\'eau froide.', 'Chauffer la crème avec 40 g de sucre, y dissoudre la gélatine essorée.', 'Verser dans des verrines et réserver 4 h au frais.', 'Mixer les fruits rouges chauds avec le reste du sucre pour le coulis.'],
  },
  {
    name: 'Tiramisu', category: 'Dessert', time: 30, veg: true, servings: 6,
    ingredients: [i('Mascarpone', 250, 'g', 'frais'), i('Œufs', 3, '', 'frais'), i('Sucre', 80, 'g', 'sucre'), i('Biscuits à la cuillère', 24, '', 'sucre'), i('Café', 30, 'cl', 'sucre'), i('Cacao en poudre', 2, 'c. à soupe', 'sucre')],
    steps: ['Fouetter les jaunes avec le sucre, ajouter le mascarpone.', 'Monter les blancs en neige et les incorporer délicatement.', 'Alterner biscuits trempés dans le café et crème.', 'Réserver 6 h au frais et saupoudrer de cacao.'],
  },
  {
    name: 'Pain perdu', category: 'Dessert', time: 15, veg: true, servings: 4,
    ingredients: [i('Pain rassis', 8, 'tranche', 'boulangerie'), i('Œufs', 2, '', 'frais'), i('Lait', 25, 'cl', 'frais'), i('Sucre', 40, 'g', 'sucre'), i('Beurre', 30, 'g', 'frais')],
    steps: ['Battre œufs, lait et sucre.', 'Tremper les tranches de pain.', 'Les dorer au beurre à la poêle 2 min de chaque côté.'],
  },
  {
    name: 'Salade de fruits', category: 'Dessert', time: 15, veg: true, servings: 4,
    ingredients: [i('Pommes', 2, '', 'fruits'), i('Bananes', 2, '', 'fruits'), i('Oranges', 2, '', 'fruits'), i('Kiwis', 2, '', 'fruits'), i('Citron', 1, '', 'fruits'), i('Sucre', 20, 'g', 'sucre')],
    steps: ['Éplucher et couper tous les fruits en morceaux.', 'Arroser de jus de citron et saupoudrer de sucre.', 'Réserver au frais.'],
  },
  {
    name: 'Cookies aux pépites de chocolat', category: 'Dessert', time: 25, veg: true, servings: 6,
    ingredients: [i('Farine', 200, 'g', 'sucre'), i('Beurre', 100, 'g', 'frais'), i('Sucre', 100, 'g', 'sucre'), i('Œufs', 1, '', 'frais'), i('Pépites de chocolat', 100, 'g', 'sucre'), i('Levure chimique', 1, 'c. à café', 'sucre')],
    steps: ['Mélanger le beurre mou et le sucre, ajouter l\'œuf.', 'Incorporer farine, levure et pépites.', 'Former des boules sur une plaque et cuire 10 min à 180 °C.'],
  },
  {
    name: 'Banana bread', category: 'Dessert', time: 60, veg: true, servings: 8,
    ingredients: [i('Bananes', 3, '', 'fruits'), i('Farine', 200, 'g', 'sucre'), i('Sucre', 100, 'g', 'sucre'), i('Beurre', 80, 'g', 'frais'), i('Œufs', 2, '', 'frais'), i('Levure chimique', 1, 'sachet', 'sucre')],
    steps: ['Écraser les bananes bien mûres.', 'Mélanger avec le beurre fondu, le sucre et les œufs, puis la farine et la levure.', 'Verser dans un moule à cake et cuire 45 min à 180 °C.'],
  },
  {
    name: 'Flan pâtissier', category: 'Dessert', time: 60, veg: true, servings: 8,
    ingredients: [i('Pâte brisée', 1, '', 'frais'), i('Lait', 75, 'cl', 'frais'), i('Œufs', 3, '', 'frais'), i('Sucre', 150, 'g', 'sucre'), i('Maïzena', 70, 'g', 'epicerie'), i('Sucre vanillé', 1, 'sachet', 'sucre')],
    steps: ['Porter le lait à ébullition avec le sucre vanillé.', 'Fouetter œufs, sucre et maïzena, verser le lait chaud et faire épaissir sur le feu.', 'Verser sur la pâte et cuire 40 min à 180 °C ; laisser refroidir avant de démouler.'],
  },
  {
    name: 'Poires belle-Hélène', category: 'Dessert', time: 30, veg: true, servings: 4,
    ingredients: [i('Poires', 4, '', 'fruits'), i('Sucre', 100, 'g', 'sucre'), i('Chocolat noir', 100, 'g', 'sucre'), i('Crème liquide', 10, 'cl', 'frais'), i('Glace vanille', 1, 'pot', 'surgeles')],
    steps: ['Pocher les poires épluchées 20 min dans 1 l d\'eau avec le sucre.', 'Faire fondre le chocolat avec la crème.', 'Servir les poires avec une boule de glace et la sauce chocolat.'],
  },
  {
    name: 'Gaufres', category: 'Dessert', time: 30, veg: true, servings: 6,
    ingredients: [i('Farine', 250, 'g', 'sucre'), i('Lait', 50, 'cl', 'frais'), i('Œufs', 3, '', 'frais'), i('Beurre', 80, 'g', 'frais'), i('Sucre', 50, 'g', 'sucre'), i('Levure chimique', 1, 'sachet', 'sucre')],
    steps: ['Mélanger farine, levure et sucre, puis les œufs et le lait.', 'Ajouter le beurre fondu, laisser reposer 30 min si possible.', 'Cuire dans le gaufrier bien chaud.'],
  },
];
