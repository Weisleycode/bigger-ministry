/* ---------- Comment et pourquoi : écrit une fois, rendez-vous, sans réseau (29 déc. 2026) ---------- */
{const i=REGLES.findIndex(x=>x[0]==='deuxfaces');REGLES.splice(i<0?1:i+1,0,
['unefois','Écrit une fois, lu partout','Vous n’écrivez rien deux fois.',[
 ['Une annonce','Elle paraît sur l’Accueil de chacun, puis dans Communauté. Corrigée ou retirée, elle l’est chez tous.','Deux versions d’une même annonce sèment le trouble.'],
 ['Pour qui ?','Toute l’église, les ministres et responsables, ou une équipe. Les autres ne la reçoivent pas, même cachée dans leur téléphone.','Ce qui est réservé doit vraiment l’être.'],
 ['Les responsables','Qui reçoit une place de responsable ou d’adjoint reçoit aussi ce qui s’adresse aux responsables. Quand la place prend fin, cela s’arrête.','Personne n’a à tenir une deuxième liste.'],
 ['La page de l’église','L’heure des cultes, l’adresse, le conseil et les photos s’écrivent une fois, et chacun lit la même page.','Une église n’a qu’un visage.'],
 ['Les services','Un service créé ou renommé l’est chez tous.','On se comprend quand on emploie les mêmes mots.']]],
['rendezvous','Prendre rendez-vous','Le ministre ouvre des heures, chacun choisit la sienne.',[
 ['Le ministre','Il ouvre ses heures. L’église voit les heures, jamais les noms.','On ne sait pas qui consulte son pasteur.'],
 ['Le fidèle','Il choisit une heure et écrit son motif. Seul le ministre le lit, puis répond.','Une parole confiée reste entre deux personnes.'],
 ['Un empêchement','Chacun peut annuler, avec un mot. L’heure redevient libre.','Prévenir, c’est déjà respecter l’autre.']]],
['planservice','Le planning de mon service','Qui sert, à quel poste, et quel jour.',[
 ['Qui le prépare','Le responsable du service et son adjoint, depuis leur espace : L’équipe, puis Planning de l’équipe.','Celui qui connaît l’équipe est le mieux placé.'],
 ['Les postes','On écrit un poste, puis on choisit la personne. On peut en ajouter à tout moment.','Une équipe grandit.'],
 ['La réponse','Chacun reçoit la demande et dit oui, non, ou « je réfléchis ».','Servir est un choix.']]],
['sansreseau','Sans Internet','Ce que vous écrivez n’est pas perdu.',[
 ['Pendant la coupure','Vous continuez d’écrire. L’application garde ce qui n’est pas parti.','Le réseau manque souvent là où l’on se réunit.'],
 ['Au retour','Tout part seul, sans rien refaire, et l’application vous le dit.','Vous ne devez pas vous demander si c’est arrivé.']]])}
