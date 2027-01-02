# La charpente de la copie d'essai

Le code de l'application d'essai n'est plus un seul fichier à modifier : il est rangé en 24 morceaux dans `src/essai/`, du socle (`01-socle.js`) aux écrans des maquettes (`18-ecrans-maquettes.js`, `19-accueil-espaces-maison.js`, `20-communaute.js`, `21-interieurs-messages.js`, `22-ordinateur-cases.js`, `23-partage-reel.js`), puis `99-fin.js` qui ferme le tout et reste toujours en dernier.

## Modifier l'application
1. Modifier le bon morceau dans `src/essai/`.
2. Lancer `node outils/assembler.js` : il refait `essai/app.js` (le fichier que lit le navigateur).
3. Lancer `node outils/essai-fumee.js` : l'app s'ouvre sur téléphone et sur ordinateur, chaque entrée de la barre du bas s'affiche, aucune erreur.

## Les garde-fous
- `node outils/assembler.js --verifier` refuse si quelqu'un a modifié `essai/app.js` directement sans passer par les morceaux.
- À chaque envoi sur GitHub, ces vérifications tournent toutes seules (`.github/workflows/verifier-essai.yml`).
- Les règles du serveur ont leurs propres tests (`firebase/tests-etape2B.js` et `firebase/tests-messages-communaute.js`, avec l'émulateur Firebase).

## Ce qui ne change pas
- `essai/app.js` reste identique, octet pour octet : l'application fonctionne exactement comme avant.
- La version en service (racine) et `stable/` ne sont pas touchées.

`node outils/essai-touchable.js [largeurs] [profils] [dossier]` : ouvre 25 pages par profil et vérifie qu'aucun bouton n'est caché, même en partie, sous un autre.

`node outils/essai-sortie.js [secondes] [profils]` : ouvre les fenêtres et vérifie qu'on peut toujours les quitter, par la croix en haut et en touchant à côté.
`node outils/essai-touchable.js [largeurs] [profils] [dossier]` : ouvre 29 pages par profil et vérifie qu'aucun bouton n'est caché, même en partie, sous un autre.

`node outils/essai-culte.js` : l'exemple du culte de Noël, vu par sept places. Vérifie ce que chacun lit, et surtout ce qu'il ne lit pas.

Avec l'émulateur : `firebase/tests-culte-prive.js` (règles) et `firebase/tests-culte-prive-app.js` (l'application, cinq comptes témoins et un invité).

`node outils/essai-mise-a-jour.js` : une nouveauté arrive dans les pages déjà ouvertes, sans perdre un texte commencé ; et les premières pages, encore vides. Le numéro de version se change à un seul endroit, `essai/sw.js` : `assembler.js` le recopie.

`node outils/essai-marque.js` : le logo se voit à l’ouverture, à l’entrée, en haut de l’Accueil, dans le menu de l’ordinateur et sous Plus. Le dessin est dans `essai/marque.svg`, le nom dans `src/essai/59-marque.js`.

`node outils/essai-cours.js` : les cours, de la liste à la publication. Avec l’émulateur : `firebase/tests-cours.js`.

`node outils/essai-cours-dates.js` : un cours à heure fixe, le fixer, changer une date, l’annuler, préparer le texte pour WhatsApp. Avec l’émulateur : `firebase/tests-cours-dates.js`. Le direct sans titre, la question « C’est votre cours ? » et l’enregistrement rangé dans le cours : `firebase/tests-direct-libre.js`.
`node outils/essai-direct.js` : le direct audio dans les exemples, sans aucun son. Avec l’émulateur : `firebase/tests-direct.js` (règles, passeur, puis de vraies voix entre trois écrans). Le passeur est dans `cloudflare/direct/worker.js`, son adresse dans `src/essai/60-direct.js` (`DIRW`, vide tant que le service n’est pas relié). Ses deux réglages, `SON_ID` et `SON_CLE`, restent chez Cloudflare et n’entrent jamais dans ce dépôt.


`node outils/essai-ministere.js [dossier]` : Mon ministère en quatre lieux (`src/essai/73-mon-ministere.js`), le retour au même onglet, un espace neuf, la santé qui reste dans l'agenda.
- `essai-notes-a-cle.js` : fermer une note ou une révélation à clé, une par une ; rien ne reste en clair, rien ne se perd.
- `essai-parcours.js` : Mon parcours en trois lieux, le même pour chacun ; rendre grâce chaque jour, relire ses mercis.
- `essai-service.js` : l'espace d'un service (équipier, adjoint, responsable) : quatre lieux, qui voit quoi, décisions, sondage, budget de ce service seulement, qui publie pour toute l'église.
- `essai-espaces.js` : Trésorerie et Administration : quatre lieux, aucun outil perdu, chaque retour au même lieu.
- `essai-gerer.js` : « Gérer l'église » en trois onglets (`src/essai/98-zzzzzzz-gerer.js`) : ce qui attend, une page par chose, une seule liste de ministres, les droits côté Administration. Sur le serveur : `firebase/tests-gerer.js`.
- `essai-repertoire.js` : le répertoire, mon numéro et la note lue avec deux accords, pour six profils. Sur le serveur : `firebase/tests-repertoire.js` (règles) et `firebase/tests-repertoire-app.js` (plusieurs comptes).
- `essai-boites.js` : chaque outil garde ses notes et rien d'une autre boîte ; « Toutes mes notes » les réunit ; « Mes mots et mon suivi » des services. Sur le serveur : `firebase/tests-mes-mots-app.js`.
- `essai-ministere-complet.js` : le budget d'un ministère, les déplacements, le jour de repos, ceux que je forme, et le répertoire dans Communauté, pour six profils. Sur le serveur : `firebase/tests-budget-ministere.js` (règles) et `firebase/tests-budget-ministere-app.js` (plusieurs comptes).

`node outils/essai-tri.js` : une vraie église commence avec l'essentiel, les exemples montrent tout. Avec l'émulateur, `node firebase/tests-tri.js 390` (ou `1440`) : cinq comptes, aucune porte vers un outil fermé, l'ouverture arrive chez les autres, personne d'autre ne peut ouvrir. Un outil s'ajoute au tri dans `TRI` (`src/essai/98-z-tri.js`) ; partout ailleurs, demander `estOuvert('clé')`. Les autres essais avec l'émulateur ouvrent tous les outils (`banc(NM,t,{tri:1})` garde le tri).

`node firebase/tests-voir.js 390` (ou `1440`) : avant l'essai, qui peut ouvrir un outil peut les regarder tous dans son seul compte (`src/essai/98-z-voir.js`). Les autres ne voient rien de plus, et ce que ces outils enverraient est arrêté. Un nouvel outil qui envoie quelque chose s'ajoute à `VRE`.
- `essai-bible-espace.js` : la Bible en quatre lieux ; surligner, garder, noter, comparer, chercher, suivre un plan, revenir. Vérifie aussi que chaque passage des sujets et des plans existe.
- `essai-cellules.js` : les cellules et la page de l’église dans l’église d’exemple, cinq écrans. Sur le serveur : `firebase/tests-cellules.js` (règles) et `firebase/tests-cellules-app.js` (plusieurs comptes et un lien sans compte).
- `essai-ecrire.js` : « J’écris, puis je choisis » ; les quatre rangements, les dossiers, une note jamais copiée, la préparation d’un fidèle visible de lui seul, et 150 prédications sans longue liste.
- `essai-revelations.js` : une note avec ou sans verset ; du verset vers mes notes, d’un souvenir vers le verset, avec une Bible en papier, et en préparant un message. Vérifie qu’une note n’est jamais copiée et que tout ce qui était écrit avant reste.

- `essai-ecouter.js` : Plus › « Écouter », un seul replay par jour au moment choisi, un replay qui devient un cours (pour soi, ou pour l’église avec accord). Avec l’émulateur : `firebase/tests-ecouter.js`.
- `essai-radio.js` : la radio de l’église ; jamais lancée seule, titre suivant, minuteur, pause pendant un direct, proposer, valider, retirer, et fermée dans une vraie église. Avec l’émulateur : `firebase/tests-radio.js`.
- Les missions de bout en bout : `firebase/tests-missions.js` (six comptes : confier, refuser, confier à une autre personne, finir, retirer, sans réseau, et qui ne doit rien lire). La page de l’église : `firebase/tests-page-eglise.js` (huit comptes : ce que l’application permet et ce que le serveur accepte doivent dire la même chose).
- `neuf-audits.js` a une sixième situation : une vraie église où tous les outils gardés en réserve sont ouverts.
- L’invitation « Être prévenu(e) » : `firebase/tests-invitation-avis.js` (oui, pas maintenant, liaison manquée, accord fermé, appareil plein : après rechargement elle ne revient pas et les choix restent).
- L’heure du culte : `firebase/tests-heure-culte.js` (quatre appareils : un seul « Enregistrer », ce qui manque se voit, la fenêtre se referme, les autres le lisent aussitôt, le programme de bout en bout).
- Toucher un avis : `firebase/tests-avis.js` (culte à conduire, mission, service, demande privée, réponse reçue ; application ouverte, puis fermée : la chose elle-même s’ouvre, jamais une page vide).
- Le Conducteur, « Ce dimanche » et « Le mois » : `firebase/tests-moderation.js` (six comptes : un nom par dimanche, un seul envoi, répondre pour une date sur deux, remplacer, retirer, le message pour WhatsApp, et qui ne doit pas lire la liste).
- « Je ne peux pas » avec un mot, « Vous » ou « Tu », un autre dimanche proposé, et l’accord qui revient : `firebase/tests-refus.js` (un dossier en argument garde les images).
- « À faire », la seule page des tâches, missions et réponses attendues, et ce qu’elle devient après minuit : `firebase/tests-a-faire.js`.
- « Vous voulez y aller ? » : `outils/essai-y-aller.js` (toutes les adresses, et les transports de chaque ville : Lille, Île-de-France, Lyon, Marseille ; sans serveur) et, avec l’émulateur, `firebase/tests-y-aller.js` (trois comptes : carte, copie, envoi, trajet, avis touché application fermée, culte spécial ou annulé). L’avis de départ lui-même : `firebase/tests-notifications.js`.
- « Vous voulez y aller ? » : `outils/essai-y-aller.js` (toutes les adresses, sans serveur) et, avec l’émulateur, `firebase/tests-y-aller.js` (trois comptes : carte, copie, envoi, trajet, avis touché application fermée, culte spécial ou annulé). L’avis de départ lui-même : `firebase/tests-notifications.js`.
- `essai-point-dore.js` : le point doré mène jusqu'à ce qui attend une réponse, puis s'en va (`src/essai/98-zzzzzz-point-dore.js`, une seule liste : `gdAtt`) ; l'heure ou la date en doré pour ce que la personne dit important (`aqIm`). Avec l'émulateur : `firebase/tests-point-dore.js`.
- `essai-agenda-accueil.js` : l'agenda garde tout, l'Accueil montre ce qui compte maintenant (`src/essai/98-zzzzz-agenda-accueil.js`, une seule règle : `aqPh`). Le calendrier avance : cinq mois, un mois, une semaine, la veille, le jour. Avec l'émulateur : `firebase/tests-agenda-accueil.js` (quatre comptes, rechargement entre chaque geste et sa lecture).
- Un mot que l'on tape reste dans sa case quand la page se redessine toute seule, montants compris, et la case se vide une fois enregistrée : `firebase/tests-mot-tape.js [390|1440]`. Un espace se dessine en deux temps : `98-zzzz-cases.js` rend les mots à la fin du second.

- Les deux côtés de chaque échange : `firebase/tests-echanges.js` (six comptes, douze demandes, l'application laissée ouverte sans y toucher : la demande puis la réponse doivent se lire sur l'Accueil, une seule fois, et se relancer). `src/essai/98-zzzzzz-reponses.js`.
- `essai-missions.js` : confier en un geste, suivre, relancer une fois par jour, l’importance, et la mission reçue qui devient une tâche (`src/essai/98-zzzzz-missions-claires.js`). Entre vrais comptes : `firebase/tests-missions.js`.
- Le rappel d’une tâche qui fait sonner le téléphone : avec l’émulateur et les dépendances de `firebase/fonctions`, `firebase/tests-rappels.js` (l’heure, la nuit, le culte, jamais deux fois, rien de privé, et l’application). Code : `rappels()` dans `firebase/fonctions/index.js` et `src/essai/98-zzzzz-rappels-sonnent.js`. Rien ne change à l’écran tant que les fonctions ne sont pas remises en service.

- À chaque demande ses réponses (`src/essai/98-zzzzzz-z-echange.js`) : `firebase/tests-reponses-demande.js [390|1440]` (deux comptes : proposer un moment, refuser, accepter, annuler, un besoin, une prière, relancer, demande retirée, les deux agendas).
- `essai-pris.js` : « Suis-je libre ? » (`src/essai/98-zzzzzz-zz-pris.js`) sous chaque demande et en écrivant dans son agenda : rien en conflit, déjà pris, trop juste (route, préparation), proche ; proposer une autre heure, décaler, revenir. Une nouvelle fenêtre où l’on s’engage s’ajoute dans `jlCx`. Que rien ne parte vers les autres : `firebase/tests-reponses-demande.js`.
`node outils/essai-retour-messages.js` : le retour depuis une conversation mène à l'écran d'avant (flèche, geste, geste compté deux fois par l'iPhone, avis touché), et de même pour quelques pages ouvertes depuis une liste (`src/essai/98-le-retour.js`).
- `essai-rappel-bandeau.js` : le rappel d’une tâche quand l’application est ouverte (bandeau en haut, « C’est fait », « Plus tard », une seule fois, jamais par-dessus ce qu’on écrit). Code : `src/essai/98-zzzzz-rappels-bandeau.js`.
- Une demande sans réponse : le rappel automatique (48 h, 8 h si urgent ou proche, ni la nuit ni pendant le culte) est essayé dans `firebase/tests-notifications.js` ; l’ouverture de la demande précise dans `firebase/tests-avis.js` ; « une mission faite est barrée partout » dans `outils/essai-missions.js`.
- « Pas pu cette fois » (raconter ce qui a bloqué, reporter, réponse de qui a confié) : `firebase/tests-suite-mission.js`, avec l’émulateur.
- Qui confie à qui (ministre, assistant, responsable, fidèle) et « Demander un coup de main » : `firebase/tests-coup-de-main.js`, avec l’émulateur.
- « C’est fait » et « Pas pu cette fois » côte à côte, bandeau de ce qui vient d’arriver, avis qui sonne quand personne ne regarde : `firebase/tests-suite-mission.js`, `firebase/tests-coup-de-main.js`, `firebase/tests-notifications-app.js`. Code : `src/essai/98-zzzzzz-zzzzz-bien-visible.js` et `essai/sw.js`.
