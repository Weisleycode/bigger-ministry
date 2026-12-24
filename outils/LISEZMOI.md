# La charpente de la copie d'essai

Le code de l'application d'essai n'est plus un seul fichier à modifier : il est rangé en 18 morceaux dans `src/essai/`, du socle (`01-socle.js`) aux écrans des maquettes (`18-ecrans-maquettes.js`).

## Modifier l'application
1. Modifier le bon morceau dans `src/essai/`.
2. Lancer `node outils/assembler.js` : il refait `essai/app.js` (le fichier que lit le navigateur).
3. Lancer `node outils/essai-fumee.js` : l'app s'ouvre sur téléphone et sur ordinateur, chaque entrée de la barre du bas s'affiche, aucune erreur.

## Les garde-fous
- `node outils/assembler.js --verifier` refuse si quelqu'un a modifié `essai/app.js` directement sans passer par les morceaux.
- À chaque envoi sur GitHub, ces vérifications tournent toutes seules (`.github/workflows/verifier-essai.yml`).
- Les règles du serveur ont leurs propres tests (`firebase/tests-etape2B.js`, avec l'émulateur Firebase).

## Ce qui ne change pas
- `essai/app.js` reste identique, octet pour octet : l'application fonctionne exactement comme avant.
- La version en service (racine) et `stable/` ne sont pas touchées.
