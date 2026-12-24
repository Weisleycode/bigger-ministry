# Les sauvegardes (le toit et les tuiles)

## Ce qui est déjà sauvegardé
- **Le code** : tout l'historique est sur GitHub ; chaque version peut être retrouvée.
- **La copie de secours dans l'app** (v78) : chacun peut télécharger ses propres données.
- **Les règles du serveur** : une copie de secours de celles en service est rangée dans `etape2/audit-2B/`.

## Ce qui manque : la sauvegarde automatique des données (Firestore)
Firebase sait faire une sauvegarde chaque jour, gardée plusieurs jours, mais seulement avec le forfait payant **Blaze** (paiement à l'usage ; pour une petite base, quelques centimes à quelques euros par mois).

### À faire ensemble, sur ton go (ces réglages se font avec ton compte, jamais avec tes identifiants dans le chat)
1. Console Firebase › projet bigger-ministry › passer au forfait Blaze, avec une **alerte de budget** (par exemple 10 € par mois) pour ne jamais avoir de surprise.
2. Firestore › onglet des sauvegardes et de la reprise après sinistre › créer une **sauvegarde quotidienne**, gardée 7 jours.
3. Activer la **restauration à un instant donné** (revenir jusqu'à 7 jours en arrière, à la minute près).
4. Faire un essai de restauration sur une base de test, une fois, pour être sûrs que ça marche.

## Plus tard (2027)
- Une sauvegarde hebdomadaire gardée plusieurs mois, rangée à part.
- Le plan « et si tout tombe ? » : qui fait quoi, en combien de temps on revient.
