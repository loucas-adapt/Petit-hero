/* Assemble le jeu : colle les fichiers de src/ (dans l'ordre de leur nom) en un seul jeu.js, dans un même bloc.
   Lancer : node outils/assembler.js        (après avoir modifié un fichier de src/)
   Le jeu chargé par les joueurs reste un seul fichier : rien ne change pour eux. */
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),SRC=path.join(ROOT,'src');
const head=fs.readFileSync(path.join(SRC,'_entete.txt'),'utf8');
const parts=fs.readdirSync(SRC).filter(f=>/^\d\d-.*\.js$/.test(f)).sort();
const out=head+'{\n'+parts.map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('')+'}\n';
try{new Function(out)}catch(e){console.error('Erreur de syntaxe, jeu.js non modifié :',e.message);process.exit(1)}
fs.writeFileSync(path.join(ROOT,'jeu.js'),out);
console.log(`jeu.js assemblé : ${parts.length} fichiers, ${out.length} caractères`);
