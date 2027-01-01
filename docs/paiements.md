# Le paiement en ligne, le jour du lancement

État : **préparé, fermé**. Aucun argent ne bouge. Dans les exemples, le paiement est simulé. Dans une vraie église, la porte n'existe pas tant que `PAYW` (src/essai/98-zzzzz-tr6-portes.js) est vide.

## Le trajet
1. Le téléphone annonce un don ou un billet : `pub/{église}/tpay/{id}`, avec `st: 'att'`. Il ne peut rien écrire d'autre (règle du serveur, essais dans `firebase/tests-tresorerie.js`).
2. Il ouvre `PAYW + 'payer?e={église}&i={id}'`. Le service relit la fiche, prend **le montant de la fiche**, et ouvre la page de paiement du prestataire, **sur le compte de l'église** (paiement direct au compte relié). BIGGER MINISTRY ne détient jamais l'argent.
3. Le prestataire prévient le service, avec une signature à vérifier. Le service, et lui seul, écrit `st: 'paye'` et garde `at` à l'heure du moment. Le même avis reçu deux fois ne change rien.
4. La trésorerie reçoit la recette toute seule (`pay_{id}`, compte « Dons en ligne »). Le don se relie à la fiche du donateur, et entre dans son reçu fiscal. Un billet n'y entre jamais.
5. Le versement groupé du prestataire se relie dans « La banque » : un transfert pour le montant reçu, une dépense « Frais bancaires » pour les frais. Jamais compté deux fois.

## Ce qu'il faut avant d'ouvrir
- [ ] Le compte du prestataire, au nom de la personne qui porte l'application (direction retenue : Stripe Connect). Elle l'ouvre elle-même ; ses identifiants ne se donnent à personne.
- [ ] Chaque église relie son propre compte (identité du responsable, IBAN, papiers de l'association).
- [ ] Le service `payer` et la réception des avis, avec la clé secrète gardée chez l'hébergeur, jamais dans le code.
- [ ] Le remboursement : il écrit une dépense « remboursement », et retire le don du reçu (ou annule le reçu).
- [ ] Les conditions de vente des billets, et la page de confidentialité à jour.
- [ ] Un essai complet avec les cartes d'essai du prestataire, puis un vrai don de 1 €.
- [ ] Alors seulement : `PAYW`, puis `dons` et `prix` avec `e: 2` dans TRI.
