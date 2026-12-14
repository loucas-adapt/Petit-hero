# Tests automatiques

Ces tests chargent le vrai jeu dans un navigateur sans fenêtre et vérifient que les failles corrigées ne reviennent pas :
renaissance infinie, boss rejoués, ouverture des paquets, succès, murs du village, absence de dessins 2D.

```
npm install playwright
npx playwright install chromium
node tests/run.js
```
