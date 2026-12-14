# Petit Héros

Un petit jeu pour téléphone : tape sur les monstres, fais évoluer ton héros, recrute des alliés, construis et défends ton village, et collectionne des cartes.

**Jouer :** ouvre la page GitHub Pages de ce dépôt sur ton téléphone. Dans le menu du navigateur, « Ajouter à l'écran d'accueil » l'installe comme une appli (elle marche ensuite hors connexion).

La partie est enregistrée dans le navigateur de chaque joueur.

## Version 1.2
- Équipement visible sur le héros (onglet Héros) : arme, main gauche, armure (8 armures colorées avec cape et casque) et sort. On les gagne sur les boss, dans les défis et pendant les raids.
- Nouveaux objets : 8 armes, 10 objets de main gauche, 6 sorts (Foudre, Blizzard, Appel aux armes, Bénédiction d'or, Lame spectrale, Potion de rage).
- Sauvegarde : sauvegarde en ligne automatique avec le compte, code de récupération pour retrouver sa partie sur un autre téléphone, et sauvegarde par code sans compte (Réglages → Sauvegarde).
- Mode en ligne (Supabase) : compte avec un simple pseudo, liste des joueurs, attaque directe de leurs villages sans code, notification quand on se fait attaquer.
- Guerre de villages entre amis (village, bouton « Amis ») : partage le code de ton village, attaque celui de ton ami avec une armée qui dépend de ton village (chevaliers, barbares, voleuses, mages) ; son village se défend tout seul avec ses tours, ses remparts et son Lumi. Il t'attaque à son tour et le jeu compare les étoiles pour désigner le gagnant.

## Version 1.1
- Zones de défi (onglet Missions, dès la zone 15) : 3 défis par jour parmi 9 règles spéciales (Bras seuls, Course folle, Mur de boucliers, Increvables, Œil de lynx, Boss enragé, Insaisissables, Pays des géants, Canon de verre). Récompenses : étoiles, or, poussière d'étoile, et un paquet épique pour les 3 défis réussis.
- Correctif du son sur iPhone après être revenu dans le jeu.

## Version 1.0
- Aventure : 100 zones et 10 régions (nouvelles : Abysses, Citadelle d'ombre, Éden céleste) ; à partir de la zone 25, les boss ont une capacité (blindé, agile, régénération).
- Équilibrage : monstres plus résistants, gains hors connexion à 20 % (30 % après 5 renaissances) sur 6 h maximum.
- Renaissance : le niveau du héros est conservé, aperçu du gain de puissance, conseil « bon moment pour renaître » et 6 paliers (auras, ouvriers en plus, départ plus loin, meilleurs gains hors connexion).
- Village : Lumi défend les raids, 9 types de squelettes et 2 boss, Raid du Roi chaque semaine (paquet épique), villageois au travail, toits colorés selon le niveau, remparts faciles à poser.
- Cartes : 186 cartes dont 6 mythiques (environ 1 paquet sur 1000), bonus fort pour les cartes rares, pouvoirs légendaires et mythiques, ouverture animée, paquets épiques, objectifs de collection et auras spéciales.

## Fichiers
- `index.html` : tout le jeu (HTML, CSS, JavaScript).
- `art.js` : icônes game-icons.net.
- `kk/` : modèles 3D (convertis en JSON), textures, bruitages et leurs licences.
- `lib/` : three.js r147 (licence MIT).
- `sw.js`, `manifest.json`, `icon-*.png` : installation et jeu hors connexion.

## Crédits
- Modèles 3D : [KayKit](https://kaylousberg.itch.io/) par Kay Lousberg (CC0) : Medieval Hexagon, Adventurers, Skeletons, Halloween Bits, Dungeon Remastered.
- Pièce, poussière et bruitages : Starter Kits de [Kenney](https://github.com/KenneyNL) (CC0 pour les modèles, MIT pour les kits).
- Icônes : [game-icons.net](https://game-icons.net) (Lorc, Delapouite et contributeurs), CC BY 3.0.
- Rendu 3D : [three.js](https://threejs.org) (MIT).
