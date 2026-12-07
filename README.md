# Lotus Holidays (Angular 22 + CSS)

Site de voyage : header, page d'accueil (hero, about, discover, experience, video tour, places, newsletter, sponsors) et footer.

## Démarrage
```bash
npm install
npm start        # http://localhost:4200
npm run build    # build de production dans dist/
```

## Structure
- `src/app/components/header` : en-tête fixe, menu mobile, mode sombre (mémorisé)
- `src/app/components/footer` : pied de page
- `src/app/pages/home` : corps de la page d'accueil (données dans `home.ts`)
- `src/styles.css` : tout le CSS (variables, thème sombre, sections, media queries), classes de type BEM
- Swiper 14 : slider coverflow de la section Discover (`home.ts`), CSS chargé via `angular.json`
- `public/img` : images de remplacement en SVG

## Images
Remplacez les fichiers de `public/img` par vos photos (jpg/webp) puis mettez à jour les chemins dans `src/app/pages/home/home.ts` et `home.html`.

## Polices et icônes
Raleway, Open Sans et Remixicon sont chargés par CDN dans `src/index.html`.

## Vidéo
Ajoutez votre fichier `public/video.mp4` : le bouton play/pause de la section Video Tour le lira.

## Pages (Angular Router)
- `/` : accueil
- `/circuits` et `/excursions` : page Circuits & Excursions (même composant, onglet choisi via `data.tab`)
- `/circuits/:slug` et `/excursions/:slug` : pages de détails (ex. `/circuits/lagons-et-ilots`, `/excursions/snorkeling-blue-bay`)
- `/excursions?cat=dauphins` : présélectionne une catégorie (slugs dans `src/app/data/tours.data.ts`)

Les circuits, excursions, durées et prix (« Sur demande ») sont des données d'exemple dans `src/app/data/tours.data.ts`.
L'e-mail du bouton de contact (`tours.html`) est un exemple : remplacez-le.

Le composant `app-booking` (formulaire de demande) est partagé par les deux pages de détails : il prépare un e-mail (`mailto:`) avec la date, l'horaire et le nombre de personnes.

## Langues (FR / EN)
- Sélecteur à drapeaux dans le header ; le choix est mémorisé (`localStorage`) et la balise `<html lang>` est mise à jour.
- Textes de l'interface : `src/app/i18n/strings.ts` (clé → [français, anglais]), utilisés avec `t('cle')` dans les templates.
- Données (circuits, excursions, catégories) : textes bilingues `T('français', 'english')` dans `src/app/data/tours.data.ts`.
- Pour ajouter une langue : étendre `Lang`, ajouter une colonne dans `strings.ts` et une valeur dans chaque `T(...)`.

## Données et prix
- Les excursions et le circuit (forfait 3 jours) sont dans `src/app/data/tours.data.ts`, avec le détail (faits, points forts, programme, inclus / non inclus, à savoir, à apporter) en français et en anglais.
- Le champ `price` (euros par personne) est facultatif : sans valeur, le site affiche « Sur demande ». Quand il est renseigné, la carte affiche « À partir de … », et le formulaire calcule le total selon le nombre de personnes. `priceNote` précise la date du tarif.
- Prix déjà renseigné : « Dauphins et merveilles volcaniques » (204 €, tarif relevé pour le 5 décembre 2026).
- Les prix du site de référence sont chargés par leur système de réservation : ils ne peuvent pas être lus automatiquement, il faut les saisir à la main.

## Prix du site de référence (relevés)
- `price` : tarif en euros par personne (formule partagée / standard) ; `private` : tarif de l'option privée pour le groupe (bateau ou véhicule privé). Le formulaire de réservation propose les deux formules et calcule le total (personnes × prix, ou prix du groupe pour l'option privée).
- `also` : catégories supplémentaires d'une excursion. « Activités exclusives » regroupe automatiquement les excursions qui ont une option privée.
- Le forfait 3 jours (Essentials) est à 396 € ; l'option nage avec les dauphins est partagée, sauf mise à niveau privée.
- Ces prix sont ceux affichés à la date de relevé : vérifiez-les avant publication. Les photos du site source ne sont pas reprises (droits).

## Photos (libres de droits)
Les images viennent de Pexels (Dominik Ruhl : Le Morne, Maconde, lagon, marina, dauphin, catamaran) et d'Unsplash (Stephan Kelle : Le Morne). Elles sont chargées depuis leurs serveurs (licences Pexels / Unsplash : usage gratuit, crédit apprécié, affiché dans le footer). Si une photo ne charge pas, `public/img/fallback.svg` s'affiche.
Plusieurs sujets partagent la même photo faute d'image adaptée (Chamarel, thé, tortues, Port-Louis…) : remplacez les URLs dans `home.ts`, `home.html` et `src/app/data/tours.data.ts`, ou téléchargez vos photos dans `public/img` pour un site autonome.

## Page de réservation (`/booking` et `/booking/:slug`)
- Étape 1 : activité (excursions et circuits), formule partagée ou privée, date, horaire, nombre de voyageurs.
- Étape 2 : coordonnées et lieu de prise en charge. Étape 3 : récapitulatif et acceptation des conditions.
- Le bouton « Faire une demande » des fiches ouvre cette page avec l'activité, la formule, la date, l'horaire et le nombre de voyageurs déjà remplis.
- Il n'y a pas de serveur : la confirmation génère une référence et un e-mail prérempli (`contact@lotusholidays.com`, à remplacer dans `booking-page.ts`). Pour de vrais paiements ou un contrôle de disponibilité, il faudra brancher une API (ex. Laravel).

## Logo
Enregistrez votre logo sous `public/img/logo.jpg` (format carré ou horizontal, idéalement 400 px de haut ou plus). Il s'affiche dans le header (40 px sur mobile, 48 px sur ordinateur) et dans le footer. Tant que le fichier est absent, le nom « Lotus Holidays » s'affiche en texte.
Pour un autre format (`.png`, `.svg`), changez l'extension dans `header.html` et `footer.html`. Pour la favicon, remplacez `public/favicon.svg`.

## Réservation depuis la liste
Chaque carte de la page Circuits & Excursions a un bouton « Réserver » qui ouvre `/booking/:slug` : l'activité est déjà choisie et affichée avec ses détails, et un bouton « Changer d'activité » rouvre la liste (recherche, filtres, cartes rectangulaires).

## Page Contact (`/contact`)
- Coordonnées, téléphone, formulaire de message et carte : les valeurs sont dans `src/app/data/contact.data.ts` (adresse, téléphone, e-mail de réception).
- Le formulaire valide les champs puis ouvre l'application e-mail du visiteur avec le message prérempli (`mailto:`). Pour envoyer sans application e-mail, il faut une API (ex. Laravel) qui reçoit le formulaire.
- La carte est un iframe Google Maps généré à partir de l'adresse ; le bouton « Voir sur la carte » ouvre le lien Bing Maps fourni.

## Hero en slider
Le hero est un slider Swiper plein écran (fondu, zoom lent, texte animé ligne par ligne, flèches, pastilles et barre de progression). Les 4 diapositives se modifient dans `src/app/pages/home/home.ts` (`slides` : image, sous-titre, 3 lignes de titre, bouton et lien). L'animation automatique est désactivée pour les visiteurs qui demandent moins d'animations.

## Connexion au backend Laravel
Le site lit et envoie ses données à l'API Laravel (projet `lotus-holidays-backend`).

1. Démarrez le backend : `php artisan migrate --seed && php artisan serve` (http://localhost:8000).
2. Vérifiez `src/environments/environment.ts` : `apiUrl: 'http://localhost:8000/api/v1'`.
   En production, `environment.prod.ts` contient l'adresse publique de l'API (à remplacer).
3. Démarrez le front : `npm start` (http://localhost:4200). Le backend autorise cette origine (`CORS_ALLOWED_ORIGINS`).

Ce qui passe par l'API (`src/app/services/`) :
- **Catalogue** (`CatalogService`) : catégories, excursions et circuits (`GET /categories`, `GET /activities?lang=all`). Le site garde les deux langues et change de langue sans recharger.
- **Réservation** : la page `/booking` envoie `POST /bookings`. La référence et le total affichés sont ceux calculés par le serveur ; les erreurs de validation ramènent à l'étape concernée.
- **Contact** : `POST /contact` (avec champ piège anti-robot). **Newsletter** : `POST /newsletter`.
- **Coordonnées** de la page Contact : `GET /settings/contact`.

Si l'API est injoignable, `useStaticFallback: true` fait afficher le catalogue statique (`src/app/data/`) avec un avis « hors connexion » ; les envois (réservation, contact, newsletter) affichent un message d'erreur, avec un e-mail prérempli en secours. Mettez `useStaticFallback: false` pour n'utiliser que les données du backend.

## Administration (`/admin`)
Back-office intégré au site, relié à l'API d'administration du backend (`/api/v1/admin`). Il n'est pas lié depuis le site public : ouvrez directement `http://localhost:4200/admin`.

- **Connexion** : e-mail et mot de passe du compte créé par le seeder du backend (`admin@lotusholidays.test` / `password` par défaut). Le jeton est conservé dans le navigateur ; une réponse 401 déconnecte automatiquement.
- **Tableau de bord** : réservations par statut, voyages à venir, chiffre d'affaires confirmé, nouveaux messages, abonnés, activités en ligne, dernières demandes.
- **Réservations** : filtres (statut, recherche, dates, tri), détail dans un panneau, changement de statut avec note et envoi (ou non) d'un e-mail au client, suppression.
- **Activités** : liste avec recherche, filtres et interrupteur « en ligne » ; formulaire complet (nom, description, lieu, tarifs standard et privé, horaires, catégories, photo avec envoi de fichier, informations clés, points forts, programme, inclus / non inclus, à savoir, à apporter), tous les textes en français et en anglais.
- **Catégories** : création, modification, suppression. **Messages** : lecture, statuts (nouveau, lu, répondu), réponse par e-mail. **Newsletter** : liste des abonnés, export CSV.

Le code se trouve dans `src/app/admin/`. L'administration est en français uniquement.
