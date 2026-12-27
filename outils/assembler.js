// Assemble src/essai/*.js (dans l'ordre des numéros) en essai/app.js, le fichier que lit l'application.
// Usage : node outils/assembler.js          → écrit essai/app.js
//         node outils/assembler.js --verifier → vérifie seulement que essai/app.js correspond aux morceaux
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),D=path.join(R,'src/essai'),O=path.join(R,'essai/app.js');
// Un seul numéro de version, celui de essai/sw.js : sans lui, une page déjà ouverte ne saurait pas qu'une nouveauté est en ligne.
const ver=(/bm-essai-(v\d+)/.exec(fs.readFileSync(path.join(R,'essai/sw.js'),'utf8'))||[])[1],VJ=path.join(R,'essai/version.json'),V07=path.join(D,'07-demarrage-partage-conseils.js');
if(!process.argv.includes('--verifier')){const a=fs.readFileSync(V07,'utf8'),b=a.replace(/const APPV='v\d+'/,`const APPV='${ver}'`);if(a!==b)fs.writeFileSync(V07,b);fs.writeFileSync(VJ,JSON.stringify({v:ver})+'\n')}
const parts=fs.readdirSync(D).filter(f=>/^\d\d-.*\.js$/.test(f)).sort();
const out=parts.map(f=>fs.readFileSync(path.join(D,f),'utf8')).join('');
if(process.argv.includes('--verifier')){
  const cur=fs.readFileSync(O,'utf8');
  if(cur!==out){console.error('✗ essai/app.js ne correspond pas aux morceaux de src/essai/. Modifiez les morceaux, puis lancez : node outils/assembler.js');process.exit(1)}
  if(JSON.parse(fs.readFileSync(VJ,'utf8')).v!==ver||!cur.includes(`const APPV='${ver}'`)){console.error('✗ le numéro de version diffère entre essai/sw.js, essai/version.json et l’application. Lancez : node outils/assembler.js');process.exit(1)}
  console.log(`✓ essai/app.js = ${parts.length} morceaux, identique octet pour octet`);
}else{fs.writeFileSync(O,out);console.log(`essai/app.js assemblé à partir de ${parts.length} morceaux (${out.length} caractères)`)}
