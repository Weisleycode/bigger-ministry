/* ---------- Comment et pourquoi : écrit une fois, rendez-vous, sans réseau (29 déc. 2026) ---------- */
{const i=REGLES.findIndex(x=>x[0]==='deuxfaces');REGLES.splice(i<0?1:i+1,0,
['unefois','Écrit une fois, lu partout','Vous n’écrivez rien deux fois.',[
 ['Une annonce','Elle paraît sur l’Accueil de chacun, puis dans Communauté. Corrigée ou retirée, elle l’est chez tous.','Deux versions d’une même annonce sèment le trouble.'],
 ['Pour qui ?','Toute l’église, les ministres et responsables, ou une équipe. Les autres ne la reçoivent pas, même cachée dans leur téléphone.','Ce qui est réservé doit vraiment l’être.'],
 ['Les responsables','Qui reçoit une place de responsable ou d’adjoint reçoit aussi ce qui s’adresse aux responsables. Quand la place prend fin, cela s’arrête.','Personne n’a à tenir une deuxième liste.'],
 ['La page de l’église','Tout en haut de Communauté. L’heure des cultes, l’adresse, le conseil et les photos s’écrivent une fois, et chacun lit la même page. Trois places peuvent la modifier : le ministre principal, l’administrateur et le responsable de la communication. Le bouton « Qui peut modifier » les montre par leur nom, et le ministre principal y confie cette place.','Une église n’a qu’un visage.'],
 ['Les services','Un service créé ou renommé l’est chez tous.','On se comprend quand on emploie les mêmes mots.']]],
['rendezvous','Prendre rendez-vous','Le ministre ouvre des heures, chacun choisit la sienne.',[
 ['Le ministre','Il ouvre ses heures. L’église voit les heures, jamais les noms.','On ne sait pas qui consulte son pasteur.'],
 ['Le fidèle','Il choisit une heure et écrit son motif. Seul le ministre le lit, puis répond.','Une parole confiée reste entre deux personnes.'],
 ['Un empêchement','Chacun peut annuler, avec un mot. L’heure redevient libre.','Prévenir, c’est déjà respecter l’autre.']]],
['bible','La Bible','Un espace à part, où l’on entre sans être projeté dans un chapitre.',[
 ['Accueil','Le verset du jour, la lecture à reprendre, et tout ce que vous avez gardé.','On retrouve ce qui nous a parlé.'],
 ['Bible','Un livre puis un chapitre, un passage écrit, ou un mot. Un seul champ cherche tout.','Peu de gestes, peu de défilement.'],
 ['Surligner','Touchez un verset, puis une couleur. La même couleur touchée encore l’enlève.','Cela doit se comprendre sans explication.'],
 ['Noter','Touchez un verset, puis « Noter ». Une étoile marque le verset. Vous seul la voyez.','Ce que Dieu enseigne à travers les Écritures mérite d’être gardé.'],
 ['Plans','Sept jours, un livre, ou toute la Bible. On peut mettre en pause et reprendre. Aucun compte de jours, aucun retard.','La lecture n’est pas une course.'],
 ['Découvrir','Des sujets, comme la paix ou le pardon : des passages seulement, sans commentaire de l’application.','L’application range, elle n’enseigne pas à la place des ministres.'],
 ['La fenêtre','Sur les autres pages, le livre en haut ouvre une petite fenêtre : consulter sans perdre ce que l’on écrit, ou entrer dans la Bible.','On garde sa place des deux côtés.']]],
['revelations','Ce que le Seigneur m’a montré','Une seule note, avec ou sans verset, que l’on retrouve partout où elle sert.',[
 ['Écrire','Dans « Mes révélations » ou « Ma vie avec Dieu », ou à côté d’un verset. Le texte suffit.','Une parole reçue s’écrit quand elle vient.'],
 ['Relier','Tapez « jean 10 3 » sur la note, tout de suite ou des mois plus tard. Il peut y avoir plusieurs passages.','La lumière vient parfois après.'],
 ['Depuis un verset','Touchez le verset, puis « Ce que j’ai sur ce verset » : vos notes, vos prédications, votre surlignage.','On relit avec tout ce que l’on a déjà reçu.'],
 ['Retrouver','La loupe, à côté de la Bible, cherche partout avec un seul mot. En lisant, touchez un verset, puis « Retrouver une note » : on la relie aussitôt.','On se souvient rarement de tout.'],
 ['Ne pas mélanger','Courses, choses à faire, pensées du jour : dans « Mes notes ». Ce que Dieu vous montre : ici, avec une étoile dans la Bible. Une note de prédication reste avec sa prédication.','Chaque chose garde sa place, et tout se retrouve.'],
 ['Ranger','Par date, par passage ou par prédication. Une note sans passage garde sa place.','Chacun se souvient à sa manière.'],
 ['Préparer une prédication','Écrivez les passages : vos notes sur ces passages viennent d’elles-mêmes. Vous choisissez celles que vous prenez.','L’application rapproche des passages. Elle n’interprète rien.'],
 ['Qui les voit','Vous seul. Elles peuvent aussi se fermer à clé.','Ce que l’on reçoit dans le secret reste à soi.']]],
['ecrire','J’écris, puis je choisis','Une seule porte pour écrire, et tout se range à sa place.',[
 ['Écrire','Le bouton est en haut de l’Accueil. On écrit d’abord. Ensuite seulement, on dit ce que c’est : une note, ce que le Seigneur m’a montré, une prédication, un cours.','Une pensée se perd pendant que l’on cherche où la mettre.'],
 ['Ne rien choisir','Cela reste une note de tous les jours : courses, choses à faire, idées. On peut choisir plus tard.','L’application ne devine pas à votre place.'],
 ['Changer d’avis','On touche un autre choix, ou « Annuler ». La note change de place, elle n’est jamais recopiée.','Deux copies finissent toujours par se contredire.'],
 ['Mes notes','Quatre rangements déjà faits se tiennent à jour tout seuls. En dessous, chacun crée ses dossiers.','On retrouve sans avoir tout trié.'],
 ['Préparer une prédication','Chacun le peut, pour une méditation, un partage, un message confié. Chez qui n’est pas ministre, cela reste dans ses notes, sans aucun moyen de publier.','Préparer ne donne pas un titre. La place de celui qui prêche se reçoit dans l’église.'],
 ['Retrouver parmi beaucoup','« Mes prédications » montre la prochaine et les trois dernières. Pour le reste : un mot, ou des boîtes par date, livre de la Bible, thème et série. Dix au plus par page.','On vient chercher une prédication, pas faire défiler une liste.'],
 ['Mes cours','Les cours que vous suivez dans l’église, et vos notes de chaque leçon, viennent ici tout seuls. Une formation suivie ailleurs s’y note aussi.','La note de la leçon et celle de vos notes sont une seule et même note.'],
 ['Qui les lit','Vous seul. Une prédication ne paraît que si vous la partagez.','On écrit librement quand on sait qui lit.'],
 ['Sur l’Accueil','« Ranger mon Accueil » permet de monter, descendre ou cacher « Écrire et mes notes ».','Chacun a sa manière.']]],
['planservice','Le planning de mon service','Qui sert, à quel poste, et quel jour.',[
 ['Qui le prépare','Le responsable du service et son adjoint, depuis leur espace : L’équipe, puis Planning de l’équipe.','Celui qui connaît l’équipe est le mieux placé.'],
 ['Les postes','On écrit un poste, puis on choisit la personne. On peut en ajouter à tout moment.','Une équipe grandit.'],
 ['La réponse','Chacun reçoit la demande et dit oui, non, ou « je réfléchis ».','Servir est un choix.']]],
['quiconduit','Qui conduit le culte','Une seule personne, connue de tous.',[
 ['Qui choisit','Le Père de la vision et le ministre principal, ou le responsable qu’ils ont nommé pour cela. Planning, Conducteur, puis Préparer.','Celui qui porte l’autorité choisit.'],
 ['Comment','Pour un seul dimanche, à tour de rôle, ou toujours la même personne. Un choix pour un dimanche passe avant le tour.','On organise une fois, on ajuste quand il le faut.'],
 ['La personne','Elle le voit sur son Accueil. Elle peut dire « Je ne peux pas ce jour-là », sans dire pourquoi. Le ministre principal le lit et choisit quelqu’un d’autre.','Servir est un choix.']]],
['reponses','Une réponse revient toujours','Rien ne reste sans suite.',[
 ['La fiche de bienvenue','L’accueil l’écrit, l’équipe pastorale la reçoit, avec la demande de prière. Le reste de l’équipe d’accueil ne lit pas cette prière.','Une prière se confie à un berger.'],
 ['Je m’en occupe, puis c’est fait','Une mission, un incident, une urgence, une demande d’un autre service : on répond « Je m’en occupe ». Une ligne reste alors sur l’Accueil. On la touche plus tard pour dire « C’est fait », et la personne qui l’a confié suit les deux.','On porte ensemble, sans se surveiller.'],
 ['Un refus entre services','Il s’affiche chez celui qui a demandé, avec la raison.','Il reste du temps pour chercher ailleurs.'],
 ['Une dépense','La trésorerie voit un point doré dès qu’un service demande. Au-delà de la limite, la demande attend le ministre principal.','Personne n’avance l’argent sans réponse.']]],
['sansreseau','Sans Internet','Ce que vous écrivez n’est pas perdu.',[
 ['Pendant la coupure','Vous continuez d’écrire. L’application garde ce qui n’est pas parti.','Le réseau manque souvent là où l’on se réunit.'],
 ['Au retour','Tout part seul, sans rien refaire, et l’application vous le dit.','Vous ne devez pas vous demander si c’est arrivé.']]])}
