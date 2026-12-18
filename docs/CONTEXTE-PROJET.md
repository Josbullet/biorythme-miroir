# Biorythme Miroir — contexte du projet (fiche de passation entre instances Claude)

Mis à jour : 18 décembre 2026. Dépôt public : ne jamais y écrire de données personnelles.

## Objectif
Application de biorythme complète, responsive, au design organique et original, facile à lire.
- Courbes principales : physique, émotionnel, intellectuel. Complémentaires : intuitif, esthétique, conscience, spirituel. Chacune affichable ou masquable.
- Cadre de lecture : mois, puis calendrier annuel.
- Nombre illimité de personnes (nom + date de naissance), cartes individuelles et cartes de groupe / d'équipe.
- Documentation sourcée (Fliess, Swoboda, Teltscher + études critiques), y compris les jours critiques (passage par la ligne médiane).

## Décisions prises
| Sujet | Décision | Raison |
|---|---|---|
| Plateforme | Web app installable (PWA) : icône sur l'écran d'accueil iPhone et dans le Dock Mac | Pas de compte Apple Developer payant (refus du porteur de projet) |
| Hors ligne | Service worker (`sw.js`), cache des fichiers | Doit démarrer sans réseau sur iPhone et Mac |
| Données | `localStorage` sur chaque appareil, rien sur un serveur | Confidentialité ; pas de synchro iCloud native possible sans compte payant |
| Synchro / partage | Prévu à l'étape 3 : fichier de sauvegarde dans iCloud Drive (export/import) | Alternative gratuite à CloudKit |
| Hébergement | GitHub Pages, dépôt public `Josbullet/biorythme-miroir`, branche `main`, racine | Gratuit ; le code est public, pas les données |
| Adresse | https://josbullet.github.io/biorythme-miroir/ (après activation de Pages dans Settings → Pages) | |

## Calcul (validé)
- n = jours écoulés depuis la naissance, **jour de naissance = 0**, calcul en jours UTC.
- valeur = sin(2πn / P) ; pourcentage = (valeur + 1) / 2 × 100 (0 % creux, 50 % ligne médiane, 100 % sommet).
- Périodes : physique 23, émotionnel 28, intellectuel 33, intuitif 38, esthétique 43, conscience 48, spirituel 53 (sinusoïdes indépendantes).
- « Moyenne » = moyenne des 3 courbes principales.
- Validé au centième (10/10 valeurs) contre l'app de référence « Biorythm » v1.6.1 (JBD Software, 2010-2013) sur iPad.
- Jour critique : (1) passage par la ligne médiane entre n et n+1 ; (2) en option, croisement de deux courbes principales entre elles (comportement de l'app de référence).

## Plan validé (4 étapes)
1. **Prototype** — FAIT (fichiers de ce dépôt) : 7 courbes, vue mensuelle, personnes, hors ligne, icône.
2. Fiche documentée : sources, durées, sens des passages par la ligne médiane, critiques scientifiques — intégrée à l'app.
3. Vue annuelle, groupes / équipes, comparaison, sauvegarde et partage via iCloud Drive.
4. Fonctions supplémentaires proposées une à une, au choix du porteur de projet.

## En cours / en attente
- Activation de GitHub Pages par le porteur de projet (l'API Pages est bloquée depuis la session cloud).
- Test visuel sur iPhone et Mac (installation, icône, mode avion) : **non confirmé**.
- **Design jugé trop conventionnel.** Quatre pistes proposées, choix en attente :
  A. Mandala vivant (mois en cercle, anneau médian, rosace annuelle)
  B. Mer de nuit (rubans lumineux, ligne médiane = surface de l'eau)
  C. Tissage (fils colorés, croisements = nœuds ; dialogue possible avec le madras, à la décision du porteur de projet)
  D. Sept orbes (constellation de sphères pulsantes pour le jour, frise du mois en second plan)
  Les pistes peuvent se combiner. Prévoir une esquisse des deux pistes préférées avant de modifier l'app.

## Fichiers
- `calc.js` — moteur de calcul (testable sous Node).
- `app.js` — interface (graphique SVG, panneau du jour, gestion des personnes).
- `index.html` — structure et styles.
- `sw.js`, `manifest.webmanifest`, `icons/` — installation et hors ligne.

## Règles
- Le biorythme n'a pas de validation scientifique : le présenter comme une tradition, « un miroir, pas un verdict ».
- Aucune donnée de personne réelle dans ce dépôt public.
- Toute modification de l'interface reste « à confirmer visuellement » par le porteur de projet.
