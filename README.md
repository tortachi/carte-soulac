# Carte des locations à Soulac et alentours, été 2027

Carte des locations de vacances à Soulac-sur-Mer, au Verdon, à Grayan et à Montalivet, avec les prix et les disponibilités par semaine.

**Voir la carte : https://tortachi.github.io/carte-soulac/**

## Données

- Relevé des 24 et 25 décembre 2026, du 3 juillet au 4 septembre 2027.
- Sources : Airbnb, AJP Immobilier, Côté Particuliers et Orpi.
- Les prix et les disponibilités ne se mettent pas à jour tout seuls. Vérifiez toujours sur l'annonce avant de réserver.
- Prix Airbnb : relevés pour 1, 2, 4, 6, 8 et 10 adultes, du samedi au samedi. Le reste est une estimation.
- Leboncoin, Abritel et d'autres sites ne se laissent pas relever : le bouton « Ajouter une annonce » permet de compléter la carte.
- Orpi ne publie pas encore ses prix ni ses dates 2027.

## Fonctionnement

La page est dans `index.html` et les annonces dans `annonces.js`, une par ligne. À côté : les bibliothèques et la police (`lib/`), les icônes (`icone-*.png`) et l'image des liens partagés (`partage.jpg`). Seuls les fonds de carte (IGN, Esri) et la recherche d'adresse viennent d'ailleurs. Chaque envoi dans la branche `main` met le site à jour avec GitHub Pages, si les tests passent ; sinon, l'ancienne version reste en ligne. Un nouveau fichier du site est à ajouter à la liste copiée par `.github/workflows/tests.yml`.

`lib/` contient Leaflet 1.9.4, Leaflet.markercluster 1.5.3 et Bricolage Grotesque, avec leurs licences.

## Tests

```sh
npm ci && npx playwright install chromium   # une fois
npm test
```

Ils vérifient les annonces (adresses, positions, prix) et, dans un vrai navigateur sans réseau, les filtres, la liste qui suit la carte, les dates, les favoris, la comparaison, l'ajout d'une annonce, les liens reçus et les contrastes. GitHub les lance à chaque envoi. `PW_NAVIGATEUR_CHEMIN` désigne un Chromium déjà installé.
