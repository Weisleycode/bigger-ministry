#!/usr/bin/env bash
# Met en service l'envoi des notifications, depuis Cloud Shell (compte propriétaire du projet).
#   bash mettre-en-service.sh            → dit seulement ce qui serait fait
#   bash mettre-en-service.sh --oui      → le fait
#   bash mettre-en-service.sh --rappels  → refait seulement les rappels de tâches
#   bash mettre-en-service.sh --arreter  → retire tout (les messages de l'app ne sont pas touchés)
# Ne modifie ni les règles, ni les données des églises. Relancer ne crée rien en double.
set -euo pipefail
P=bigger-ministry
ICI="$(cd "$(dirname "$0")" && pwd)"
SA="bm-notifications@$P.iam.gserviceaccount.com"
g() { gcloud --project="$P" --quiet "$@"; }

LIEU="$(g firestore databases describe --database='(default)' --format='value(locationId)')"
case "$LIEU" in
  eur3) REGION=europe-west1 ;;
  nam5|nam7) REGION=us-central1 ;;
  *) REGION="$LIEU" ;;
esac
echo "Base de données : $LIEU. Fonctions : $REGION."

# Les rappels de tâches : un index, puis un passage toutes les 5 minutes. gcloud ne sait pas indexer un champ
# pour tout un groupe de collections : on passe par l'adresse de Google, avec le compte de la personne.
rappels() {
  local URL FAIRE=create
  echo "    Les rappels de tâches : un index, puis un passage toutes les 5 minutes"
  curl -sS --fail-with-body -o /dev/null -X PATCH -H "Authorization: Bearer $(g auth print-access-token)" -H 'Content-Type: application/json' \
    "https://firestore.googleapis.com/v1/projects/$P/databases/(default)/collectionGroups/rapt/fields/at?updateMask.fieldPaths=indexConfig" \
    -d '{"indexConfig":{"indexes":[{"queryScope":"COLLECTION","fields":[{"fieldPath":"at","order":"ASCENDING"}]},{"queryScope":"COLLECTION_GROUP","fields":[{"fieldPath":"at","order":"ASCENDING"}]}]}}'
  URL="$(g functions describe resume --gen2 --region="$REGION" --format='value(serviceConfig.uri)')"
  g scheduler jobs describe bm-rappels --location="$REGION" >/dev/null 2>&1 && FAIRE=update
  g scheduler jobs "$FAIRE" http bm-rappels --location="$REGION" --schedule='*/5 * * * *' --time-zone=Europe/Paris \
    --uri="$URL/?rappels=1" --http-method=GET --oidc-service-account-email="$SA" --oidc-token-audience="$URL"
  g scheduler jobs run bm-rappels --location="$REGION"
}
if [ "${1:-}" = "--rappels" ]; then rappels; exit 0; fi

if [ "${1:-}" = "--arreter" ]; then
  g scheduler jobs delete bm-resume --location="$REGION" || true
  g scheduler jobs delete bm-rappels --location="$REGION" || true
  g functions delete message --gen2 --region="$REGION" || true
  g functions delete message-reseau --gen2 --region="$REGION" || true
  g functions delete message-cellule --gen2 --region="$REGION" || true
  g functions delete resume --gen2 --region="$REGION" || true
  echo "Arrêté."
  exit 0
fi
if [ "${1:-}" != "--oui" ]; then
  echo "Serait créé : un compte de service limité, les fonctions « message » (à chaque message) , « message-reseau » (groupes entre églises) et « message-cellule » (demandes pour venir dans une cellule), la fonction « resume » (toutes les 15 minutes)."
  echo "Pour le faire : bash $0 --oui"
  exit 0
fi

echo "1/5 Services Google nécessaires"
g services enable cloudfunctions.googleapis.com run.googleapis.com eventarc.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com cloudscheduler.googleapis.com pubsub.googleapis.com

echo "2/5 Compte de service, limité à la base et aux événements"
g iam service-accounts describe "$SA" >/dev/null 2>&1 || g iam service-accounts create bm-notifications --display-name="BIGGER notifications"
for i in 1 2 3 4 5 6; do
  g projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role=roles/datastore.user --condition=None >/dev/null && break
  [ "$i" = 6 ] && exit 1
  sleep 5
done
g projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role=roles/eventarc.eventReceiver --condition=None >/dev/null

COMMUN=(--gen2 --runtime=nodejs22 --region="$REGION" --source="$ICI" --service-account="$SA"
  --memory=256Mi --timeout=60s --min-instances=0 --max-instances=3 --no-allow-unauthenticated)

echo "3/5 Fonction « resume »"
g functions deploy resume "${COMMUN[@]}" --entry-point=resume --trigger-http
URL="$(g functions describe resume --gen2 --region="$REGION" --format='value(serviceConfig.uri)')"
g run services add-iam-policy-binding resume --region="$REGION" --member="serviceAccount:$SA" --role=roles/run.invoker >/dev/null

echo "4/5 Fonction « message »"
# La première fois, Google met quelques minutes à préparer les événements : on réessaie.
ecoute() { # nom de la fonction, chemin écouté
  for i in 1 2 3; do
    g functions deploy "$1" "${COMMUN[@]}" --entry-point=message --trigger-location="$LIEU" --trigger-service-account="$SA" \
      --trigger-event-filters=type=google.cloud.firestore.document.v1.created \
      --trigger-event-filters=database='(default)' \
      --trigger-event-filters-path-pattern=document="$2" && break
    [ "$i" = 3 ] && exit 1
    echo "Nouvel essai dans 90 secondes…"
    sleep 90
  done
  g run services add-iam-policy-binding "$1" --region="$REGION" --member="serviceAccount:$SA" --role=roles/run.invoker >/dev/null
}
ecoute message 'pub/{c}/{genre}/{conv}/m/{mid}'
echo "    Les groupes entre églises : fonction « message-reseau »"
ecoute message-reseau 'rg/{id}/m/{mid}'
echo "    Les demandes pour venir dans une cellule : fonction « message-cellule »"
ecoute message-cellule 'pub/{c}/cel/{id}/p/{personne}'

echo "5/5 Le passage toutes les 15 minutes"
FAIRE=create
g scheduler jobs describe bm-resume --location="$REGION" >/dev/null 2>&1 && FAIRE=update
g scheduler jobs "$FAIRE" http bm-resume --location="$REGION" --schedule='*/15 * * * *' --time-zone=Europe/Paris \
  --uri="$URL" --http-method=GET --oidc-service-account-email="$SA" --oidc-token-audience="$URL"
g scheduler jobs run bm-resume --location="$REGION"

rappels
echo "En service. Le premier passage crée la clé : l'invitation paraît alors dans Messages."
