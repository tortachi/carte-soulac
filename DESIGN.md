# DESIGN.md : Locations à Soulac, été 2027

Système de design relevé dans `index.html`. Ne pas publier sur `main` sans accord.

## 1. Ambiance
Balnéaire, sobre et lisible : bleu des volets, blanc d'écume, brique des villas. Signature : la frise en lambrequin sous l'en-tête, à conserver.
La carte et les prix passent avant la décoration. Usage principal : téléphone.

## 2. Couleurs

Thèmes clair et sombre, selon le réglage du téléphone. Utiliser les variables, pas les valeurs.

| Variable | Clair / sombre | Rôle |
|---|---|---|
| `--volet` | `#0b4f5c` / `#0f5563` | Aplat sous un texte blanc : en-tête, bouton principal |
| `--volet-vif` | `#083d47` / `#176c7d` | Survol du bouton principal |
| `--action` | `#0b4f5c` / `#86cfdb` | Texte et contour des actions, sur `--fond` |
| `--fond` | `#fff` / `#0f2027` | Panneau, champs, épingles |
| `--ecume` | `#edf3f3` / `#1a3139` | Survol, fiche sélectionnée |
| `--encre` | `#12303a` / `#e4eef0` | Texte principal |
| `--gris` | `#51686f` / `#a5babf` | Texte secondaire |
| `--brique` | `#b23a2b` | Aplat sous un texte blanc : épingle active, dates choisies, favoris |
| `--brique-texte` | `#b23a2b` / `#ff9d8c` | Indisponible, cœur, liseré |
| `--pin` | `#1c6b45` / `#74d8a4` | Disponible |
| `--trait` | `#d3dedf` / `#2c454d` | Séparateurs |
| `--bord` | `#7d9299` / `#71888f` | Bordure de champ |
| `--eteint` | `#9fb0b4` / `#5d747b` | Désactivé |
| `--alerte` | `#fdf0cf` / `#43361a` | Fond d'alerte |
| `--mer` | `#dbe7ea` / `#16303a` | Fond de carte |
| `--focus` | `#a86500` / `#f0b34a` | Focus (`#e8a317` sur l'en-tête) |

Sources (points sur la carte et les fiches) : Airbnb `#c2385a`, AJP Immobilier `#1a74b8`, Côté Particuliers `#c47a00`, Orpi `#7a4fa3`, ajouts personnels `#1c6b45`.

## 3. Typographie
Police : `"Bricolage Grotesque", system-ui, sans-serif`. Base : 15px / 1.4. Trois graisses : 400, 600, 700.

| Usage | Taille | Graisse |
|---|---|---|
| Titre `h1` | 21px (18px sur mobile) | 700 |
| Prix | 21px | 700 |
| Compteur de résultats | 17px | 700 |
| Nom d'une annonce | 15px | 600 |
| Détails | 14px | 400 |
| Libellés de champ | 13px | 400 |

## 4. Composants
- **Bouton principal** : fond `--volet`, texte blanc, rayon 8px, graisse 600.
- **Bouton secondaire** : fond `--fond`, bordure 1px `--action`, texte `--action`.
- **Bouton sur l'en-tête** : transparent, bordure `#ffffff80`, survol `#ffffff24`.
- **Champ** : hauteur 44px, rayon 8px, 16px sur mobile (évite le zoom sur iPhone).
- **Fiche** : liste à plat séparée par `--trait` ; sélection = fond `--ecume` et liseré `--brique-texte` de 4px.
- **Épingle** : étiquette `--fond` avec point de couleur ; active = fond `--brique`, halo blanc.
- **Comparaison** : deux à quatre favoris. Le critère au-dessus, une valeur par colonne ; pas de défilement de côté sur téléphone. Le meilleur est signalé par un mot en `--pin`, seulement s'il est seul et comparable (frais compris).
- **Alerte** : fond `--alerte`, rayon 6px.

## 5. Mise en page
- Ordinateur : panneau de 420px à gauche, carte à droite, en-tête au-dessus du panneau.
- Jusqu'à 760px : carte ou liste en plein écran, bouton flottant pour basculer, aperçu en bas.
- La liste suit la zone visible dès que le visiteur déplace la carte. La case « Seulement la zone visible » et le bouton en bas de liste permettent d'annuler, et ce choix est respecté ensuite.
- Espacement courant : 6, 8, 10, 12, 16px.
- Rayons : 8px (contrôles), 14px (aperçu, fenêtre).

## 6. Profondeur
Peu d'ombres, réservées à ce qui flotte sur la carte (épingles, bouton, aperçu). Le panneau reste plat.

## 7. Règles
- Ne pas changer le fonctionnement, les textes, les identifiants HTML ni les clés de stockage.
- Tout reste dans `index.html`, sans compilation ni nouvelle dépendance ; à part : `annonces.js` (les données), `lib/` (bibliothèques et police), les icônes et l'image de partage. Rien n'est chargé d'un autre site, sauf les fonds de carte et la recherche d'adresse.
- La couleur ne doit pas être le seul indice d'un état : garder le texte associé.
- Contraste du texte : 4,5:1 minimum.
- Cibles tactiles de 44px de haut (exception : jours du calendrier sur écran très bas).
- Conserver le focus visible et `prefers-reduced-motion`.
