# DESIGN.md : Locations à Soulac, été 2027

Système de design relevé dans `index.html`. Les sections 1 à 6 décrivent l'existant ; la section 8 liste des améliorations à valider une par une.

## 1. Ambiance
Balnéaire, sobre et lisible : bleu des volets, blanc d'écume, brique des villas. Signature : la frise en lambrequin sous l'en-tête, à conserver.
La carte et les prix passent avant la décoration. Usage principal : téléphone.

## 2. Couleurs

| Variable | Valeur | Rôle |
|---|---|---|
| `--volet` | `#0b4f5c` | En-tête, actions principales, sélection |
| `--ecume` | `#edf3f3` | Survol, fiche sélectionnée |
| `--encre` | `#12303a` | Texte principal |
| `--gris` | `#51686f` | Texte secondaire |
| `--brique` | `#b23a2b` | Favoris, épingle active, dates choisies, indisponible |
| `--pin` | `#1c6b45` | Disponible |
| `--trait` | `#d3dedf` | Séparateurs |

Autres valeurs en dur : focus `#a86500` sur fond clair et `#e8a317` sur l'en-tête, alerte `#fdf0cf`, survol du bouton principal `#083d47`, fond de carte `#dbe7ea`, bordure de champ `#7d9299`, désactivé `#9fb0b4`.

Sources (points sur la carte et les fiches) : Airbnb `#c2385a`, AJP Immobilier `#1a74b8`, Côté Particuliers `#c47a00`, Orpi `#7a4fa3`, ajouts personnels `#1c6b45`.

## 3. Typographie
Police : `"Bricolage Grotesque", system-ui, sans-serif`. Base : 15px / 1.4.

| Usage | Taille | Graisse |
|---|---|---|
| Titre `h1` | 21px (18px sur mobile) | 700 |
| Prix | 21px | 700 |
| Compteur de résultats | 17px | 650 |
| Nom d'une annonce | 15px | 550 |
| Détails | 14px | 400 |
| Libellés de champ | 13px | 400 |

## 4. Composants
- **Bouton principal** : fond `--volet`, texte blanc, rayon 8px, graisse 600.
- **Bouton secondaire** : fond blanc, bordure 1px `--volet`, texte `--volet`.
- **Bouton sur l'en-tête** : transparent, bordure `#ffffff80`, survol `#ffffff24`.
- **Champ** : hauteur 44px, rayon 8px, 16px sur mobile (évite le zoom sur iPhone).
- **Fiche** : liste à plat séparée par `--trait` ; sélection = fond `--ecume` et liseré `--brique` de 4px.
- **Épingle** : étiquette blanche avec point de couleur ; active = fond `--brique`, halo blanc.
- **Alerte** : fond `#fdf0cf`, rayon 6px.

## 5. Mise en page
- Ordinateur : panneau de 420px à gauche, carte à droite, en-tête au-dessus du panneau.
- Jusqu'à 760px : carte ou liste en plein écran, bouton flottant pour basculer, aperçu en bas.
- Espacement courant : 6, 8, 10, 12, 16px.
- Rayons : 8px (contrôles), 14px (aperçu, fenêtre).

## 6. Profondeur
Peu d'ombres, réservées à ce qui flotte sur la carte (épingles, bouton, aperçu). Le panneau reste plat.

## 7. Règles
- Ne pas changer le fonctionnement, les textes, les identifiants HTML ni les clés de stockage.
- Tout reste dans `index.html`, sans compilation ni nouvelle dépendance.
- La couleur ne doit pas être le seul indice d'un état : garder le texte associé.
- Contraste du texte : 4,5:1 minimum.
- Cibles tactiles de 44px de haut (exception : jours du calendrier sur écran très bas).
- Conserver le focus visible et `prefers-reduced-motion`.

## 8. Améliorations proposées
1. Créer des variables pour les valeurs en dur de la section 2.
2. Unifier les graisses (450, 550, 600, 650, 700) en trois : 400, 600, 700.
3. Ajouter un mode sombre à partir des variables.

## 9. Consigne pour l'agent
« Lis DESIGN.md. Applique l'amélioration n° X de la section 8 dans `index.html`, en respectant la section 7. Travaille sur une branche et ne publie pas sur `main` sans mon accord. »
