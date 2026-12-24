// Assemble src/essai/*.js (dans l'ordre des numéros) en essai/app.js, le fichier que lit l'application.
// Usage : node outils/assembler.js          → écrit essai/app.js
//         node outils/assembler.js --verifier → vérifie seulement que essai/app.js correspond aux morceaux
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..'),D=path.join(R,'src/essai'),O=path.join(R,'essai/app.js');
const parts=fs.readdirSync(D).filter(f=>/^\d\d-.*\.js$/.test(f)).sort();
const out=parts.map(f=>fs.readFileSync(path.join(D,f),'utf8')).join('');
if(process.argv.includes('--verifier')){
  const cur=fs.readFileSync(O,'utf8');
  if(cur!==out){console.error('✗ essai/app.js ne correspond pas aux morceaux de src/essai/. Modifiez les morceaux, puis lancez : node outils/assembler.js');process.exit(1)}
  console.log(`✓ essai/app.js = ${parts.length} morceaux, identique octet pour octet`);
}else{fs.writeFileSync(O,out);console.log(`essai/app.js assemblé à partir de ${parts.length} morceaux (${out.length} caractères)`)}
