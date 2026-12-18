# Lumi et l'Étoile

*(anciennement « Petit Héros »)*

Un petit jeu pour téléphone : tape sur les monstres, fais évoluer ton héros, recrute des alliés, construis et défends ton village, et collectionne des cartes.

**Jouer :** ouvre la page GitHub Pages de ce dépôt sur ton téléphone. Dans le menu du navigateur, « Ajouter à l'écran d'accueil » l'installe comme une appli (elle marche ensuite hors connexion).

La partie est enregistrée dans le navigateur de chaque joueur.

**Version 1.0 bêta** : première version publique du jeu, encore en développement. Les nouveautés arrivent au fur et à mesure.

## Contenu de la version 1.0 bêta
- Aventure : clicker, évolution du héros, alliés, donjons, portail des Terres sauvages, cartes et decks.
- Village : île agrandie parcelle par parcelle, bâtiments jusqu'au niveau 15, chemins, remparts réglables, défense et raids.
- Armée et attaques en ligne : armée composée, laboratoire, éclaireur, sorts, deck de combat, adversaires de ta force.
- Noël : calendrier de l'Avent et pack d'apparences exclusif.

## Journal de développement (de la plus récente à la plus ancienne étape)
### Étape 23
- Tower defense sans fin (bouton « Tours » du village) : les squelettes suivent un chemin sinueux jusqu'au château ; tours d'archer, de mage et catapultes à placer, améliorer (niveau 5) ou vendre avec l'or de siège. Les vagues s'enchaînent sans limite, de plus en plus dures, avec un boss toutes les 10 vagues ; bouton Auto ; 20 vies. Pierre à chaque vague, étoiles tous les 5, paquet au premier passage de chaque dizaine ; palier gardé toutes les 5 vagues pour reprendre. Le château du village renforce les tours.
- 5 nouvelles tours dans le tower defense (8 au total) : Givre (ralentit), Brasier (brûle), Baliste (très longue portée, vise le plus solide), Éclair (rebondit sur 3 squelettes), Comptoir (or de siège à chaque vague).

### Étape 22
- Inventaire (onglet Héros, bouton « Inventaire » ou toucher un emplacement) : fenêtre plein écran comme les cartes, onglets Armes / Boucliers / Sorts / Armures, recherche, tri, filtre « Possédés », fiche détaillée avec « Équiper ». 5 nouveaux boucliers (15) et 9 nouveaux sorts (15).
- Boutons du village en tuiles de bois avec icônes 3D.

### Étape 21
- Mode histoire (bouton « Histoire » du village) : 6 chapitres, 30 villages tenus par l'armée du Roi d'os, du château 1 au château 15, avec de plus en plus de tours et des rangées de remparts. Chaque village libéré ouvre le suivant ; pierre et étoiles à la première victoire (chaque étoile payée une fois), paquet à chaque boss de chapitre.
- 8 nouveaux alliés ; village plus léger sur téléphone ; gains d'absence affichés après « Jouer ».

### Étape 20
- Deux monnaies : l'or reste la monnaie de l'aventure ; le village a sa propre monnaie, la **pierre** (bâtiments, remparts, laboratoire, parcelles). Prix fixes et lisibles, non remis à zéro par la Renaissance.
- 8 nouveaux alliés (18 au total) : Garde royal, Lanceuse de dagues, Bouclier du Nord, Druidesse, Squelette repenti, Ombre libérée, Champion des glaces, Liche de l'Étoile, avec leurs cartes ; en combat, les 10 plus forts sont affichés. Village sur téléphone : 30 images/s quand la caméra ne bouge pas, ombres plus simples.
- Performances : ouverture des cartes fluide (fondu léger, liste construite après l'animation, cartes hors écran non dessinées) ; village : cases du sol dessinées en une fois, ombres recalculées seulement quand le village change, décor figé, netteté qui s'adapte au téléphone.
- Mises à jour silencieuses : un jeu resté ouvert vérifie s'il existe une nouvelle version quand on revient dessus (et toutes les 10 min) ; si oui, il sauvegarde et se recharge tout seul (jamais pendant un combat).
- Cartes : l'onglet s'ouvre en plein écran (le jeu reste visible en fondu derrière), en quatre parties : Collection, Paquets, Deck, Bestiaire ; recherche, tri (rareté, niveau, nom, non possédées) et filtre « Possédées ».
- Défense : les portes, piques, troncs, cages et caisses n'apparaissent plus sur la même ligne ; les pièges du village forment une bande devant le mur (plus sous la troupe) ; le boss est enfin visible (il n'était pas dessiné), il entre vite à l'écran, ne peut pas être touché avant, et ses PV suivent la puissance de la troupe.
- Connexion Google et synchronisation : la partie la plus avancée est gardée (niveau, zone, âmes, château, cartes, défense), plus seulement la plus récente.
- Pierre gagnée avec les carrières (anciennes mines d'or), la défense, les raids repoussés et les attaques ; échange or → pierre limité chaque jour. Les anciennes sauvegardes reçoivent un stock de départ selon leur château.

### Étape 19
- Aventure adaptée à ta force : un monstre encaisse toujours au moins 1,5 s de tes dégâts habituels (un boss 12 s), dans les zones, les défis, les donjons et les Terres sauvages. Un héros trop fort pour la zone ne balaie plus tout ; ces monstres « adaptés » rapportent plus d'or.
- Renaissance : chaque âme donne maintenant +10 % de dégâts (+5 % d'or) ; les âmes montent plus vite avec la zone atteinte, et un bonus de patience ajoute +10 % d'âmes par heure de partie (jusqu'à +100 %).
- Village : prix fixes (ils ne dépendent plus de la zone atteinte, seulement du niveau acheté) ; flèche verte sur les bâtiments améliorables ; le château ne monte qu'une fois les autres bâtiments au maximum.
- Comptes : synchronisation entre appareils (la sauvegarde en ligne la plus récente est chargée au lancement et au retour dans le jeu).
- Défense : les textes ne sortent plus de l'écran et ne se superposent plus. Codes cadeaux : nouveau type « carte mythique ».
- Attaques : artificiers visibles ; plus de plantage avec une grosse armée (les soldats d'un même type partagent un seul modèle) ; les troupes cassent le rempart devant elles au lieu de faire le tour de l'île.
- Remparts : « Annuler la dernière pose » (tout l'or rendu). Noël : le givre couvre maintenant tous les bâtiments.
- Écran titre : « Connexion Google » dès le début.
- Attaques : correction d'un plantage après plusieurs attaques (les troupes, dragons et ouvriers n'étaient jamais libérés de la mémoire graphique) ; les villages adverses mal enregistrés sont filtrés.
- Village : pendant une recherche au laboratoire, un mage y lance des sorts, une gemme magique tourne au-dessus et une bulle montre le temps restant.
- Son : « Garder ma musique » (activé par défaut) : le jeu ne coupe plus Spotify ou la musique du téléphone, ses effets se mélangent à elle.
- Écran titre : bouton « Installer sur mon téléphone » ; château améliorable jusqu'au niveau 15 (correction).

### Étape 18
- En ligne : la liste de tous les joueurs est remplacée par une recherche d'adversaire au hasard parmi les 5 joueurs dont la puissance est la plus proche (« Suivant » pour en voir un autre) ; le classement s'ouvre avec un bouton.

### Étape 17
- Terrain par parcelles : le joueur choisit l'endroit (une case d'eau au bord de l'île) et achète une parcelle de 7 cases ; pas de limite (prix ×1,45 par parcelle, 30 cases du château au plus). Chaque parcelle tire une surprise : rien (35 %), forêt (25 %), coffre (15 %), filon d'or (10 %), essences (8 %), paquet de cartes (5 %), 10 étoiles (2 %). Les anneaux achetés avant restent.
- Château et bâtiments jusqu'au niveau 15 (nouvelles teintes de niveau) ; au-delà du château 8, les nombres de bâtiments continuent de monter doucement.
- Apparences de bâtiment : pack de Noël exclusif (givre et petit sapin, sapin et bonhomme de neige au château), donné seulement aux joueurs présents entre le 1er décembre et le 6 janvier ; choix dans la fiche du bâtiment ou pour tout le village.

### Étape 16
- Camp d'entraînement (+5 places d'armée par niveau, 1 à 4 selon le château), Laboratoire (recherches de troupes, une à la fois, sans ouvrier : +25 % de vie et de dégâts par niveau, niveau max = labo + 1), Cabane d'ouvrier (+1 ouvrier chacune), Entrepôt (+1 h de réserve d'or dans chaque mine par niveau).
- Nouvelle troupe : l'Artificier (2 places, il faut un laboratoire) lance des bombes à dégâts de zone et casse les remparts ×5, +3 par niveau de recherche.
- Chemins automatiques : chaque bâtiment est relié au château par le plus court chemin, dessiné avec les tuiles de route KayKit (enneigées en hiver).
- Entraînement du héros (Force du coup, Œil critique) : achat ×1, ×10 ou Max, choix partagé avec les alliés.
- Les nouveaux bâtiments sont ajoutés en fin de liste pour que les villages déjà partagés restent lisibles.

### Étape 15
- La fenêtre « Quoi de neuf » ne s'ouvre d'elle-même qu'aux grosses mises à jour (changement du premier chiffre du numéro de version) ; la liste reste accessible dans les réglages.

### Étape 14
- En attaque, un bouton par troupe (avec le nombre restant) pour choisir quoi envoyer ; le dragon part un par un, les autres par trois.
- Deck de combat : 3 cartes choisies dans « Amis », chacune jouée une fois pendant l'attaque. Effet selon la famille : Alliés = renforts de chevaliers, Bâtiments = bombardement (remparts compris), Armes = pluie de flèches, Reliques = bouclier (dégâts ÷2), Monstres = furie (troupes ×2), Capacités = le sort de la carte, Héros = Lumi soigné et ×2, Mythiques = toutes les troupes ×2 et soignées. Plus la carte est rare et montée, plus l'effet est fort.

### Étape 13
- Troupe volante pour les attaques : le Dragon (Animated Monsters de Quaternius, CC0 ; il faut un stand de tir, 3 places) vole par-dessus les remparts et vise les tours.
- Pendant une attaque contre un joueur, le héros du village défenseur ne réapparaît plus une fois vaincu.

### Étape 12
- Village plus grand : un agrandissement par niveau de château, jusqu'à 8 (rayon 12) ; 25 remparts par niveau de château ; jusqu'à 8 archers, 4 mages, 3 catapultes et 8 pièges, utilisés aussi en défense.
- Attaques contre les joueurs : armée composée à la main (places de la caserne et des maisons ; chevalier, voleuse → mines et marché, barbare → remparts, mage → tours), phase d'éclaireur avec la portée des tours avant de lancer, sorts posés sur une zone (gel des tours, rage, soin, saut par-dessus les remparts, séisme contre les remparts, dégâts). Les cartes Alliés du deck renforcent les troupes.

### Étape 11
- Une rangée de remparts forme une seule palissade continue, même dans les virages ; chaque rempart garde sa ligne dans un rempart épais ; un rempart posé à l'unité doit toucher un autre rempart ; améliorer ou retirer toute une enceinte depuis la fiche d'un rempart ; bouton pour séparer une rangée.
- Un bâtiment peut être construit sur une case qui a un rempart (et un rempart sur la case d'un bâtiment) : la palissade suit les bords, le bâtiment est au milieu. En raid, les ennemis cassent d'abord le rempart de la case.
- Remparts : retour aux palissades posées sur les bords des cases (réglage automatique d'origine). En touchant un rempart, on pose ou enlève chacune de ses 6 palissades, et « Pareil pour toute l'enceinte » copie le choix (côté extérieur, côté château) sur tous les remparts de la même enceinte. Les liaisons de centre à centre de l'étape précédente sont retirées.

### Étape 10
- Remparts : les remparts d'une même enceinte se relient entre eux, deux enceintes côte à côte restent séparées. En touchant un rempart, on choisit à la main vers quels remparts voisins il est relié ou coupé (bouton « Revenir en automatique »).

### Étape 9
- Remparts redessinés : chaque rempart est posé sur sa case et relié par un muret droit aux remparts voisins ; une enceinte forme un contour net, un bloc de remparts n'affiche que son contour.

### Étape 8
- Mon deck (onglet Cartes) : jusqu'à 5 cartes choisies, chacune multiplie un effet dans son mode (monstres : or en aventure, héros : coups, alliés : alliés et héros en raid, armes : défense, reliques : boss, bâtiments : tours et mines, capacités : recharge, mythiques : tout le deck). Emplacements débloqués à 8, 20, 40 et 70 cartes différentes.
- Familles complètes : chaque famille donne son propre bonus permanent.
- Tour du jour (Missions) : une action en aventure, en défense, au village et aux cartes donne un paquet épique et 10 étoiles.
- La défense donne de la poussière d'étoile ; les raids repoussés donnent des étoiles et des paquets ; le premier boss de chaque dizaine de zones donne toujours un paquet.
- Étoiles plus rares (défense : seulement les records ; missions : 1 ou 2), finir une construction coûte 1 étoile par tranche de 2 minutes, cadeaux de Noël limités à 3 par défense.
- Guide : de courtes explications apparaissent au bon moment (deck, nouvel emplacement, famille complète, Tour du jour), et une pastille signale un emplacement de deck libre.
- Le héros tient ses armes, livres, potions et torches droits ; le carquois pend à la ceinture.

### Étape 7
- Noël (1er décembre – 6 janvier) : calendrier de l'Avent de 24 cases, village enneigé, défense sous la neige avec des squelettes porteurs de cadeaux, carte mythique « Lumi des neiges » (seulement par le calendrier), 9 décorations de Noël.
- Familiers (onglet Héros) : 6 animaux animés qui suivent Lumi et donnent un bonus.
- Compagnons animés en 3D (repos et attaque) à côté de Lumi.
- Le portail des Terres sauvages (dès la zone 30) : une nouvelle région en trois zones (Marais brumeux, Forêt des géants, Vallée du Tyran) avec ses créatures animées (crapauds, rats, serpents, araignées, guêpes, raptors) et ses boss (Crapaud roi, Reine des araignées, Tyran). Les donjons restent des cryptes de squelettes.
- Boss de clan hebdomadaire, PV gardés sur le serveur ; notifications de constructions et de raids quand le jeu reste ouvert en arrière-plan.
- Guerres : village adverse en rouge ; le serveur vérifie les attaques (fréquence, cohérence des étoiles) et calcule le classement depuis la sauvegarde. Nécessite `supabase/v1.9.sql`.
- Nouveaux assets libres : Quaternius (animaux, monstres, dinosaures, neige, Noël, étoile ; CC0) et Kenney (jingles, sons RPG ; CC0).

### Étape 6
- Histoire du jeu : un prologue de 5 pages au premier lancement (le royaume de l'Étoile, le Roi-Liche, Lumi, le but du jeu) et toute l'histoire avec les dix régions dans Réglages > L'histoire du royaume.
- Chargement rapide : les images 3D sont préparées à l'avance (dossier `pre/`) au lieu d'être fabriquées par le téléphone.

### Étape 5
- Village : 5 nouveaux bâtiments (taverne, marché, église, moulin à eau, stand de tir) et 30 décorations tirées de la bibliothèque (chaque décoration : +0,5 % d'or, 40 maximum).
- Donjons : 5 salles de squelettes dans un décor de donjon en 3D, un boss au bout, 3 entrées par jour.
- Arbre d'évolution : stades Ascension et Légende, 12 nouvelles formes (dont 4 squelettes) et 12 capacités.
- Équilibrage testé par simulation : début de partie plus rapide (zone 25 en ~15 min au lieu de ~2 h 30 pour un joueur actif), boss d'aventure à ×8 PV ; en défense, le boss frappe le rempart au lieu de le détruire d'un coup.
- Anti-triche : les prix ne sont plus lus dans la page, la sauvegarde est scellée, l'heure du téléphone est vérifiée. Lancer `supabase/v1.7.sql` dans Supabase pour que le journal signale ces cas.

### Étape 4
- Toutes les images sont des rendus de modèles 3D libres (KayKit, Kenney) et tous les sons sont des enregistrements Kenney : plus aucune icône 2D ni son fabriqué par le code (exceptions : l'étoile, modélisée en 3D pour le jeu car la bibliothèque n'en contient pas, et les petits pictogrammes de l'interface — onglets, réglages, son, plein écran — gardés pour rester lisibles). Voir `ASSETS.md` pour l'inventaire des modèles utilisés et non utilisés.
- Défense : décor jour/crépuscule/nuit, météo qui change le jeu, troncs, bonus à ramasser, kamikazes, taupes, chef de horde, combos, 4 types de boss, bonus choisi avant la vague, records et mode infini (après la vague 30).
- Succès (12 succès à 3 paliers) et saison mensuelle gratuite de 30 paliers (onglet Missions). Chaque boss battu pour la première fois donne sa carte.
- Ouvrir tous les paquets d'un coup ; textes d'or et d'essence regroupés.
- En ligne : classement (zone, défense, étoiles de guerre), revanche, cadeaux entre amis, clans de 5 avec objectif de la semaine, journal anti-triche. Nécessite `supabase/v1.5.sql` (à lancer une fois dans Supabase).
- Réglages : mode économie et grand texte ; écran « Quoi de neuf ? » ; tutoriel plus court ; terrain de défense préparé à l'avance.
- Correctifs : renaissance infinie avec Raccourci, boss rejoués à l'infini, murs du village collés.

### Étape 3
- Équipement visible sur le héros (onglet Héros) : arme, main gauche, armure (8 armures colorées avec cape et casque) et sort. On les gagne sur les boss, dans les défis et pendant les raids.
- Nouveaux objets : 8 armes, 10 objets de main gauche, 6 sorts (Foudre, Blizzard, Appel aux armes, Bénédiction d'or, Lame spectrale, Potion de rage).
- Sauvegarde : sauvegarde en ligne automatique avec le compte, code de récupération pour retrouver sa partie sur un autre téléphone, et sauvegarde par code sans compte (Réglages → Sauvegarde).
- Mode en ligne (Supabase) : compte avec un simple pseudo, liste des joueurs, attaque directe de leurs villages sans code, notification quand on se fait attaquer.
- Guerre de villages entre amis (village, bouton « Amis ») : partage le code de ton village, attaque celui de ton ami avec une armée qui dépend de ton village (chevaliers, barbares, voleuses, mages) ; son village se défend tout seul avec ses tours, ses remparts et son Lumi. Il t'attaque à son tour et le jeu compare les étoiles pour désigner le gagnant.

### Étape 2
- Zones de défi (onglet Missions, dès la zone 15) : 3 défis par jour parmi 9 règles spéciales (Bras seuls, Course folle, Mur de boucliers, Increvables, Œil de lynx, Boss enragé, Insaisissables, Pays des géants, Canon de verre). Récompenses : étoiles, or, poussière d'étoile, et un paquet épique pour les 3 défis réussis.
- Correctif du son sur iPhone après être revenu dans le jeu.

### Étape 1
- Aventure : 100 zones et 10 régions (nouvelles : Abysses, Citadelle d'ombre, Éden céleste) ; à partir de la zone 25, les boss ont une capacité (blindé, agile, régénération).
- Équilibrage : monstres plus résistants, gains hors connexion à 20 % (30 % après 5 renaissances) sur 6 h maximum.
- Renaissance : le niveau du héros est conservé, aperçu du gain de puissance, conseil « bon moment pour renaître » et 6 paliers (auras, ouvriers en plus, départ plus loin, meilleurs gains hors connexion).
- Village : Lumi défend les raids, 9 types de squelettes et 2 boss, Raid du Roi chaque semaine (paquet épique), villageois au travail, toits colorés selon le niveau, remparts faciles à poser.
- Cartes : 186 cartes dont 6 mythiques (environ 1 paquet sur 1000), bonus fort pour les cartes rares, pouvoirs légendaires et mythiques, ouverture animée, paquets épiques, objectifs de collection et auras spéciales.

## Fichiers
- `index.html` : la page ; `style.css` : le style ; `jeu.js` : tout le code du jeu, **assemblé** à partir de `src/`.
- `src/` : le code découpé par thème (`01-base`, `02-aventure`, `03-compte`, `04-interface`, `05-village`, `06-raids`, `07-tours`, `08-en-ligne`, `09-defense`, `10-cartes`, `11-demarrage`). On modifie ces fichiers, puis on lance `node outils/assembler.js` qui recolle `jeu.js` (et refuse s'il y a une erreur de syntaxe). Ne pas modifier `jeu.js` directement.
- `supabase/v2.0.sql` : vérifications plus strictes des attaques en ligne (taille de l'armée selon le château de la sauvegarde, durée minimale, 40 attaques par jour). À coller une fois dans Supabase ; sans lui, le jeu garde l'ancienne vérification.
- `supabase/v1.5.sql` : mise à jour du serveur pour le classement, les cadeaux, les clans et le journal anti-triche.
- `tests/` : tests automatiques (voir `tests/LISEZ-MOI.md`).
- `outils/robot.js` : robot de test qui joue au vrai jeu en accéléré (2 heures de jeu en 1 à 5 minutes) avec 5 styles : clicker pur, clicker + deck, village, défense, un peu de tout. Il note toutes les 10 minutes la zone, le niveau, les étoiles, le village, les cartes et la défense, et d'où viennent les étoiles. Lancer : `NODE_PATH=$(npm root -g) node outils/robot.js 120` (résultats dans `outils/robot-resultats.json`).
- `outils/inventaire.py` : génère `ASSETS.md`, l'inventaire des modèles 3D et des sons.
- `pre/` : images 3D préparées à l'avance (icônes, héros, monstres, décors), pour un premier lancement rapide. À refaire avec `node outils/precalcul.js` après un changement de modèle ou d'icône.
- `kk/` : modèles 3D (convertis en JSON), textures, bruitages et leurs licences.
- `lib/` : three.js r147 (licence MIT).
- `sw.js`, `manifest.json`, `icon-*.png` : installation et jeu hors connexion.

## Crédits
- Modèles 3D : [KayKit](https://kaylousberg.itch.io/) par Kay Lousberg (CC0) : Medieval Hexagon, Adventurers, Skeletons, Halloween Bits, Dungeon Remastered.
- Animaux, créatures et décors des Terres sauvages, dinosaures, décor enneigé, Noël et étoile : [Quaternius](https://quaternius.com) (CC0).
- Jingles et sons RPG : [Kenney](https://kenney.nl) (CC0).
- Pièce, poussière, tous les bruitages et l'ambiance sonore : Starter Kits de [Kenney](https://github.com/KenneyNL) (CC0 pour les modèles, MIT pour les kits).
- Rendu 3D : [three.js](https://threejs.org) (MIT).
