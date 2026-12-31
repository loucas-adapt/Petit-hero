# Audit et refonte 1.43 — Lumi et l'Étoile

## 1. Causes racines des bugs

| Bug ressenti | Cause racine (code) | Correction |
|---|---|---|
| « +60 % + +60 % ne se cumulent pas » | Les bonus se multipliaient déjà, mais `spawn()` (01-base.js) donnait aux monstres `PV = 1,5 s × powerNow()` (boss 12 s). Tout bonus permanent faisait monter les PV d'autant : gain nul. | `ADAPT={mon:.25,boss:3}` : un simple plancher contre les morts instantanées. Au-dessus, chaque bonus compte à 100 %. |
| Pouvoirs « désactivés » | `useSkill` écrivait `S.buffs[k]=now+dur` (et `freeze=now+X`). Lancer Gel (8 s) pendant Boucle (20 s) ramenait le gel à 8 s ; un pouvoir court écrasait le long. | `buffAt(n,t)` ne fait que prolonger : `S.buffs[n]=max(actuel,t)`. Tous les pouvoirs passent par lui. |
| Stats mythiques inactives | 1) Les coups automatiques mythiques sont dans `dps()`, donc dans `powerNow()`, donc annulés par l'adaptation des PV. 2) Monter une mythique demandait 2/4/8/16 copies à 0,1 % par paquet, et `CRAFT[4]=99999` : bloquée au niveau 1. | Adaptation supprimée (ci-dessus) et `CRAFT[4]=2500` : une mythique s'améliore avec la poussière. |
| Achat direct de cartes | Boutons de paquets « 20 étoiles » et « or », et fabrication des cartes « ? » inconnues. | Supprimés. La poussière ajoute seulement un exemplaire à une carte possédée (`cCount(id)>0`). |
| Éclats incompris | Monnaie du donjon (`S.cde.ecl`) sans explication. | Guide « À quoi servent mes monnaies ? » (Inventaire → Ressources, bouton « ? » du donjon, aide). |
| Pas de clavier en aventure | `KACT` ne couvrait que donjon, duel et défense. Une touche = une action dans tout le jeu. | Contexte « Aventure » (`A_…`) : Espace, 1 à 6, T. Les conflits sont vérifiés par contexte. Badges sur les boutons de pouvoir (PC). |

## 2. Règles de calcul (src/13-calcul.js, `dmgParts`)

1. **Sur une même ligne, les bonus s'additionnent.** Deux cartes Héros à +60 % donnent +120 %, soit ×2,2.
2. **Les lignes se multiplient.** Une carte Héros à +60 % et un deck Héros à +60 % donnent 1,6 × 1,6 = **×2,56**.
3. **Les pouvoirs actifs sont une ligne de plus.** Frénésie ×3 et Rage ×5 donnent ×15. Relancer un pouvoir ne fait que le prolonger.
4. **Les monstres ne suivent plus tes dégâts.** PV = max(PV de la zone, 0,25 s de ta puissance). Pour un boss, le plancher est de 3 s.

**Exemple vérifiable** (test « Refonte 1.43 »)
- Coup de base 1, évolutions ×4, niveau ×3,94, arme ×1,10, forme ×2, cartes Héros ×1,06, collection ×1,25 et Frénésie ×3.
- Produit : 1 × 4 × 3,94 × 1,10 × 2 × 1,06 × 1,25 × 3 ≈ **137**. C'est exactement `tapDmg()`, et `dmgCheck()` le vérifie à 1e-9 près.

**Mythique**
- Chaque niveau donne **+25 points de « tous les dégâts »** (`cBonus('x')`) et un coup automatique de plus par seconde.
- Du niveau 1 au niveau 2, le multiplicateur passe de 1,25 à 1,50, soit **×1,2** sur les dégâts (vérifié par test).
- Prix : 2 500 poussières par exemplaire, avec les seuils de niveau habituels (2, 4, 8 et 16 exemplaires).

## 3. Interface

- **Barre :** le bouton Cartes est remplacé par **Inventaire** (badge : paquets et nouveautés). Si des paquets attendent, il s'ouvre sur la rubrique Cartes. Fermer la collection ramène à l'inventaire.
- **D.A compacte :** marges et rembourrages réduits d'environ 40 % (encore plus sur PC), ombres plus fines, flash blanc adouci, plus de pulsation sur « Récupérer ». Les animations sont coupées si le système demande moins de mouvement.
- **Détail des dégâts :** bouton 📊 sous les statistiques du héros.

## 4. Saisons mensuelles

Chaque mois a un thème : nom et icône, un **mode vedette** dont les points comptent double, et un **grand prix au palier 30** (3 paquets épiques et 100 étoiles). Les saisons finies sont gardées dans `S.seaH`.

## 5. Limites honnêtes

- **Nouvelles zones et ennemis 3D :** pas dans cette version. Les sites de Quaternius et de Kenney ne sont pas joignables depuis cet environnement, et Blender n'y est pas installé. C'est le prochain lot.
- Les vieilles sauvegardes restent compatibles : aucun champ retiré. Les paquets déjà achetés et les cartes déjà possédées sont gardés.
