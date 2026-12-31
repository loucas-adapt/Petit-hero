# Refonte 1.44 — écran sans long défilement, Inventaire unifié, saisons complètes

## 1. Ce que l'audit a montré (à partir des captures)

| Problème | Cause | Réponse 1.44 |
|---|---|---|
| Colonne de droite à rallonge | Chaque onglet empilait 5 à 8 blocs : Missions faisait environ 4 écrans de haut (événement, portail, donjon, défis, quêtes, missions, saison, succès). | Sous-onglets compacts collés en haut du panneau. Un seul groupe visible à la fois, et le choix est retenu (`S.ui.sub`). Un point rouge signale qu'il y a quelque chose à récupérer. |
| Navigation éclatée entre Inventaire, Cartes et Collection | Trois fenêtres, avec des retours incohérents. | Une seule fenêtre « Inventaire » : la barre Équipement / Ressources / Cartes / Récompenses reste visible même dans la vue cartes. Les decks se voient en direct. |
| Portail, Donjon et Saison noyés dans Missions | Ils étaient tous empilés dans le même onglet. | Chacun a son sous-onglet : 1 clic, sans défiler. |
| Monstre qui ne meurt pas sans toucher l'écran | Le minimum de PV se calculait aussi sur 3 coups par seconde. | Ce minimum ne dépend plus que des alliés (`idlePow`) : ils finissent toujours le monstre, et toucher l'écran accélère. |
| Bouton « Entrer dans le donjon » collé à la suite | Pas de marge sous le bouton. | 18 px d'espace en dessous. |

## 2. Maquettes

### Écran principal PC (1280 × 800, rien à faire défiler)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ 🪙 1,2 Md   ⭐ 500                                        Niveau 50  🔊  ⚙️   │
├──────────────────────────────────────────┬───────────────────────────────────┤
│ ◀ [ Zone 125 · Toundra boréale · 3/10 ] ▶ AUTO │ Missions│Saison│Portail│Donjon│Év.│Succès │ ← sous-onglets
│                       FENRIR             │ ❄️ Festival d'hiver · fin dans 30 j│
│              ████████████░░░ 4,9 T PV    │ ⚡ +25 % dégâts contre la glace     │
│                                          │ [1][2][3]…[10🎁] paliers 1-30      │
│     🧝 Lumi              🐺 boss          │ Objectifs  ▓▓▓░ 1 200/2 000  +150  │
│                                          │ ✦ Passe Étoile : 3 objectifs       │
│ [🍶1][🌀2][⚡3]  ← touches affichées     │ ▸ Ce qui repart à zéro (tableau)   │
├──────────────────────────────────────────┴───────────────────────────────────┤
│  Héros   Alliés   Missions•   Évolution   Village   Inventaire•              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Inventaire unifié

```
┌──────────────────────── Inventaire ─────────────────────── ✕ ┐
│ 🪙 1,2 Md  ⭐ 500  💫 5 000      12 / 300 cartes              │
│ [ Équipement ][ Ressources ][■ Cartes ■][ Récompenses ]      │ ← toujours là
│ Deck de Lumi 2/3  [Lumi][Guerrier][ — ]                       │
│ Deck de combat 3/5 [Foudre][Gel][Soin][ — ][ — ]              │ ← en direct
│ Préréglages  [Deck 1][💾] [Deck 2][💾] [Vide][💾]             │ ← 1 clic
│ [ Paquets ][ Collection ][ Deck ][ Bestiaire ]                │
│ ┌────┐┌────┐┌────┐┌────┐  carte → « Améliorer · +1 exemplaire »│
│ └────┘└────┘└────┘└────┘  (aucun achat de carte)              │
└───────────────────────────────────────────────────────────────┘
```

## 3. Saisons

Chaque mois :
- **Durée :** un mois civil, avec le nombre de jours restants affiché.
- **Modificateur actif :** par exemple +25 % de dégâts contre la glace en janvier, ou +25 % d'or. Il est intégré au moteur de dégâts et visible dans « 📊 Détail des dégâts ».
- **Passe gratuit :** 30 paliers de 100 points. Les paliers 10, 20 et 30 sont des jalons. Le grand prix du palier 30 : 3 paquets épiques et 100 étoiles.
- **Mode vedette :** ses points comptent double.
- **5 objectifs de saison :** chacun rapporte +150 points.
- **Passe Étoile :** gratuit, il se débloque avec 3 objectifs. Il ajoute de la poussière d'étoile à chaque palier, y compris ceux déjà franchis.

### Ce qui repart à zéro, ce qui reste

| Repart à zéro le 1er du mois | Reste pour toujours |
|---|---|
| Points et paliers de saison | Toutes les récompenses déjà récupérées |
| Les 5 objectifs de saison | **Héritage :** +2 % de tous les dégâts par saison finie (`S.seaH`) |
| Passe Étoile (à redébloquer) | Or, étoiles, cartes, poussière, village, évolutions, âmes, donjon |
| Modificateur du mois | Zones, succès, bestiaire, classements passés |

## 4. Nouvelles boucles de jeu

- **Synthèse d'éclats :**
  - *Conversion :* 150 🦴 → 1 💠.
  - *Forge :* 10 💠 → 300 💫, qui servent uniquement à améliorer des cartes que tu as déjà.
  - *Réinitialisation des talents :* gratuite, tous les éclats reviennent.
- **Préréglages de decks :** 3 emplacements (💾 pour enregistrer, un clic pour charger). Ils gardent le deck de Lumi et le deck de combat. Les cartes que tu n'as plus sont ignorées.
- **Expéditions d'alliés et événements de la semaine :** ils existaient déjà (onglet Alliés et sous-onglet Événements). Ils sont maintenant à un clic.
- **Nouvelles régions (zones 121 à 140) :** Toundra boréale et Repaire du dragon. 20 nouveaux monstres faits avec les modèles libres Quaternius (loup, husky, renard, cerf, dragon), avec leurs propres couleurs et un décor enneigé.

## 5. Règles qui restent saines

- **Dégâts :** les bonus d'une même ligne s'additionnent, et les lignes se multiplient entre elles (`dmgParts`, vérifié à 1e-9 près). L'Héritage et le modificateur du mois sont deux lignes de plus.
- **Pouvoirs :** `buffAt` ne fait que prolonger un effet, jamais le raccourcir.
- **Mythiques :** +25 % de tous les dégâts par niveau et un coup automatique de plus par seconde. Amélioration à 2 500 poussières.
- **Touches PC :** deux contextes séparés (aventure, et donjon/duel/défense). Il n'y a jamais deux actions sur la même touche dans un même contexte.

## 6. Sauvegardes

Tous les nouveaux champs sont facultatifs et reçoivent une valeur par défaut au chargement : `S.ui.sub`, `S.dpre`, `S.sea.b/oc/eg`, `S.seaH` et `S.layout=144`. Aucun champ n'est retiré ni renommé : une sauvegarde 1.42 se charge telle quelle.

## 7. Limites

- **Pas de nouveaux modèles 3D :** les bibliothèques de modèles gratuites ne sont pas joignables d'ici, et Blender n'y est pas installé. Les nouvelles créatures réutilisent donc des modèles libres déjà dans le jeu, mais jamais utilisés en aventure jusqu'ici.
- **Pas de classement de saison en ligne :** le classement de la semaine existe déjà, mais celui de la saison demanderait une nouvelle table sur le serveur.
