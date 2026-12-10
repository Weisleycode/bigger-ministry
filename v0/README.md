# BIGGER MINISTRY — V0 connectée (préparation)

Cette branche prépare la V0 : de vrais comptes et des données partagées dans une même église. Rien n'est en ligne. Le site de test (branche `main`) ne change pas.

## Ce qui est prêt
- `firestore.rules` : les règles d'accès de la base de données, rôle par rôle (pasteur fondateur ou non, assistant(e), double casquette, trésorier(e), responsable louange, membre).
- `test/rules.test.mjs` : 10 scénarios vérifiés sur l'émulateur Firestore, tous verts. Par exemple :
  - le carnet n'est lisible que par le pasteur et l'assistant(e) ;
  - les notes confidentielles sont réservées au pasteur, et leur contenu sera chiffré sur le téléphone ;
  - un fidèle répond au Dimanche partagé sans compte, mais ne lit pas les réponses des autres ;
  - finances : une dépense de plus de 500 € part en attente, seul le pasteur la valide, une annulation exige un motif, et rien ne s'efface ;
  - on ne rejoint une église qu'avec une invitation, au rôle prévu par cette invitation ;
  - le journal d'activité ne se modifie jamais.
- Lancer les tests : `npm install` puis `npm test` (Java requis).

## Modèle de données (une église = `churches/{id}`)
`members` (rôles), `invites`, `people` (+ `confidential`), `tasks`, `rdv`, `sermons` (+ `private`, `responses`), `events`, `annonces`, `songs`, `setlists`, `team`, `conducteurs`, `fin`, `journal`, `prayers`. Espace personnel : `users/{uid}`.

## Ce que Jessy fera (environ 1 h, une seule fois)
1. Aller sur console.firebase.google.com avec un compte Google de BIGGER MINISTRY, puis « Créer un projet » (nom : bigger-ministry).
2. Créer la base Firestore, emplacement **Europe (eur3)**.
3. Dans Authentication, activer la connexion « Lien par e-mail », puis éventuellement « Téléphone ».
4. Ajouter une application Web et copier le bloc `firebaseConfig`. Ces valeurs ne sont pas secrètes, la sécurité vient des règles. Elles iront dans le fichier `config.js` du dépôt.
5. Plus tard, pour publier automatiquement les règles : créer une clé de service et la coller dans GitHub > Settings > Secrets, jamais dans une conversation.

## Étapes suivantes côté Claude
1. Couche de données : l'app actuelle lit et écrit en local. Il faut la brancher sur Firestore, avec un mode hors connexion.
2. Inscription : création d'église (fondateur) et invitations par lien WhatsApp pour chaque rôle.
3. Page publique du Dimanche partagé (sans compte).
4. Chiffrement des notes confidentielles sur le téléphone, avec une clé dérivée du code PIN.
5. Notifications : une mission confiée, une dépense à valider, une réponse de fidèle.

Avant d'y mettre de vraies données de fidèles (données religieuses, art. 9 RGPD), il faut une relecture juridique et une politique de confidentialité.
