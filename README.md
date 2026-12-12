# Recettes & courses

Application web pour téléphone qui permet de planifier les repas de la semaine et de partager la liste de courses avec toute la maison, en temps réel.

- **Semaine** : midi et soir du lundi au dimanche. Pour chaque repas, on coche qui mange à la cantine ou au boulot, et le nombre de personnes baisse tout seul.
- **Restes** : on peut cuisiner pour plus de monde que ceux qui mangent. Par exemple à 2, en cuisinant pour 4, ça fait 2 repas. Un bouton place les restes au prochain repas, ou sur le repas de son choix dans les 7 jours. La liste de courses compte les 4 portions une seule fois, et rien pour le repas de restes.
- **Recettes** : 118 recettes simples au départ (plats, soupes, entrées, desserts). On peut en ajouter ou les modifier, avec photo, favoris, recherche, filtres (végé, ≤ 30 min, catégorie). Les foyers créés avec une version précédente reçoivent automatiquement les nouvelles recettes, une seule fois et sans doublon.
- **Courses** :
  - **Recettes** : les ingrédients de la semaine, additionnés et triés par rayon.
  - **Divers** : dentifrice, liquide vaisselle… avec des boutons rapides pour les articles fréquents.
  - **En magasin** : tout réuni par rayon, à cocher.
- **Placard** : ce qu'on a toujours à la maison (sel, huile…) ne part jamais dans la liste.
- **Membres** : une même personne qui ouvre l'app sur plusieurs téléphones ou navigateurs (par exemple Safari et l'icône de l'écran d'accueil sur iPhone) n'apparaît qu'une fois si elle donne le même prénom. Renommer depuis un appareil renomme les autres.
- **Mises à jour** : l'app télécharge toujours la dernière version publiée quand il y a du réseau, et se recharge seule quand une nouvelle version arrive. Réglages → À propos affiche la version, un bouton « Mettre à jour l'application », et un bouton pour rajouter les recettes de départ manquantes.
- **Temps réel et hors ligne** : ce que coche une personne apparaît chez les autres immédiatement. Sans réseau au magasin, l'app continue de marcher et envoie les changements au retour de la connexion.

---

## Mise en ligne (environ 15 minutes, une seule fois)

### 1. Créer la base de données Firebase (gratuite)

1. Allez sur <https://console.firebase.google.com> avec votre compte Google, puis **Créer un projet**.
   - Nom : par exemple `recettes-courses`.
   - Google Analytics : **désactivé** (inutile ici).
2. **Activer la connexion anonyme** : menu de gauche **Créer > Authentication > Commencer**, onglet **Mode de connexion**, ligne **Anonyme**, puis **Activer** et **Enregistrer**.
3. **Créer la base** : **Créer > Firestore Database > Créer une base de données**.
   - Emplacement : `eur3 (europe)` ou `europe-west9 (Paris)`. Ce choix est définitif.
   - Mode : **production**.
4. **Coller les règles de sécurité** : dans Firestore, onglet **Règles**, remplacez tout le texte par le contenu du fichier [`firestore.rules`](firestore.rules), puis **Publier**.
5. **Récupérer la configuration** :
   - Ouvrez la roue dentée **Paramètres du projet**, onglet **Général**, section **Vos applications**, puis l'icône Web **`</>`**.
   - Surnom : `web`. Ne cochez pas « Hosting ». Cliquez sur **Enregistrer l'application**.
   - Copiez les valeurs de l'objet `firebaseConfig` affiché.
6. Collez ces valeurs dans [`docs/config.js`](docs/config.js), à la place des `A_REMPLIR`.

Ces valeurs ne sont pas secrètes : elles servent juste à trouver votre projet. Ce sont les règles de l'étape 4 qui protègent les données.

L'offre gratuite **Spark** suffit largement pour une famille : 50 000 lectures et 20 000 écritures par jour, 1 Go de données. Aucune carte bancaire n'est demandée.

### 2. Héberger l'application (GitHub Pages, gratuit)

1. Mettez ce dossier dans un dépôt GitHub. Pour GitHub Pages gratuit, le dépôt doit être **public**.
2. Dans le dépôt, ouvrez **Settings > Pages** :
   - Source : **Deploy from a branch**.
   - Branche : `main`, dossier : `/docs`.
   - Cliquez sur **Save**.
3. Après une minute, l'application est en ligne à l'adresse `https://VOTRE-NOM.github.io/NOM-DU-DEPOT/`.
4. Recommandé : dans Firebase, ouvrez **Authentication > Paramètres > Domaines autorisés** et ajoutez `VOTRE-NOM.github.io`.

Autre possibilité : héberger sur Firebase avec `npx firebase deploy --only hosting`. Le fichier `firebase.json` est déjà prêt.

### 3. Utiliser l'application

1. Ouvrez l'adresse sur votre téléphone, puis **Créer notre foyer** (nom du foyer, votre prénom, nombre de personnes).
2. Envoyez le **lien d'invitation** aux autres (par SMS, WhatsApp…). En l'ouvrant, ils entrent leur prénom et c'est tout.
3. **Installer sur l'écran d'accueil** :
   - **Android** (Chrome) : menu ⋮, puis **Installer l'application**.
   - **iPhone** (Safari) : bouton Partager, puis **Sur l'écran d'accueil**. Attention : sur iPhone, l'app installée ne partage pas sa mémoire avec Safari. À la première ouverture, choisissez **Rejoindre un foyer existant** et collez le **code du foyer** (visible dans Réglages).

---

## Sécurité

- **Le lien d'invitation sert de clé.** Toute personne qui l'a peut rejoindre le foyer : ne le partagez qu'avec vos proches.
- **Ce que garantissent les règles Firestore**, vérifié par les tests :
  - Seuls les membres d'un foyer peuvent lire ou modifier ses données.
  - Personne ne peut lister les foyers existants.
  - Un code inconnu est refusé.
- **Retirer quelqu'un :** dans la console Firebase, ouvrez Firestore et supprimez le document de la personne dans `households/<code>/members`. Pour une coupure nette, créez ensuite un nouveau foyer.
- **Option :** dans Google Cloud Console (**API et services > Identifiants**), limitez la clé API à votre domaine `github.io`.

## Photos

Les photos sont réduites sur le téléphone avant l'envoi : environ 900 px, quelques centaines de Ko, plus une vignette. Elles sont stockées dans Firestore, car le stockage de fichiers Firebase (Storage) exige désormais l'offre payante.

---

## Développement

```bash
npm install
npm run build        # compile src/ → docs/app.js
npm test             # tests du calcul de la liste de courses
```

Tester en local, sans projet Firebase, avec l'émulateur. Il faut Java.

```bash
npm run emulators    # terminal 1 : base locale (Auth + Firestore, mêmes règles)
npm run serve        # terminal 2 : http://127.0.0.1:5173/?emu
npm run test:e2e     # terminal 3 : test automatique avec deux téléphones simulés
```

Le test de bout en bout simule deux personnes. Il vérifie la création du foyer et l'arrivée par lien, la synchronisation du calendrier, des divers et des cases cochées, la cantine et les portions, et le cumul des quantités. Il teste les restes (2 personnes, cuisiné pour 4, restes le lendemain midi) et l'ajout des nouvelles recettes à un ancien foyer. Il couvre aussi le mode hors ligne puis la resynchronisation, les photos, le placard, et le refus d'un inconnu par les règles. Il enregistre des captures dans `captures/`.

**Après une modification :** lancez `npm run build`, puis augmentez `CACHE` dans `docs/sw.js` (`recettes-v4`…) et `APP_VERSION` dans `src/app.js` (puis rebuild). Le service worker sert le réseau d'abord : les téléphones reçoivent la nouvelle version dès leur prochaine ouverture avec du réseau.

| Fichier | Rôle |
|---|---|
| `src/app.js` | Démarrage, accueil (créer / rejoindre), navigation, réglages |
| `src/view-week.js` | Calendrier, cantine, portions, restes |
| `src/view-recipes.js` | Recettes : liste, fiche, formulaire, photo |
| `src/view-shopping.js` | Courses : recettes, divers, en magasin |
| `src/logic.js` | Calcul de la liste (cumul, unités, arrondis), restes, dates |
| `src/store.js` | Firebase : connexion anonyme, temps réel, hors ligne |
| `src/data.js` | Rayons, unités, recettes de départ (1ʳᵉ série) |
| `src/recipes-more.js` | Recettes de départ (2ᵉ série), ajoutées aux foyers existants |
| `firestore.rules` | Règles de sécurité de la base |
| `docs/` | Site publié (HTML, CSS, `app.js` compilé, service worker, icônes) |
