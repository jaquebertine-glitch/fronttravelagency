import { LText, T } from '../i18n/i18n.service';

export interface Category {
  slug: string;
  label: LText;
}

export interface ItineraryStep {
  title: LText;
  text: LText;
}

export interface Fact {
  label: LText;
  value: LText;
}

export interface Circuit {
  slug: string;
  name: LText;
  description: LText;
  route: LText[];
  days: number;
  tag: LText;
  image: string;
  gallery: string[];
  /** Prix par personne en euros (absent = « sur demande ») */
  price?: number;
  priceNote?: LText;
  facts: Fact[];
  highlights: LText[];
  itinerary: ItineraryStep[];
  included: LText[];
  notIncluded: LText[];
  notes: LText[];
}

export type ExcursionKind = 'terre' | 'mer';
export type Duration = 'half' | 'full';

export interface Excursion {
  slug: string;
  name: LText;
  description: LText;
  place: LText;
  duration: Duration;
  category: string;
  /** Autres catégories dans lesquelles l'excursion apparaît */
  also?: string[];
  kind: ExcursionKind;
  image: string;
  /** Prix par personne en euros (absent = « sur demande ») */
  price?: number;
  /** Prix de l'option 100 % privée, pour le groupe (euros) */
  private?: number;
  /** false = actuellement indisponible à la réservation */
  available?: boolean;
  priceNote?: LText;
  /** Horaires de départ proposés (sinon valeurs par défaut selon la durée) */
  slots?: string[];
  facts: Fact[];
  highlights: LText[];
  stops: ItineraryStep[];
  included: LText[];
  excluded: LText[];
  notes: LText[];
  bring: LText[];
}

/** Catégories d'excursions (menu du site de référence) */
export const CATEGORIES: Category[] = [
  { slug: 'terrestres', label: T('Excursions terrestres', 'Land excursions') },
  { slug: 'en-mer', label: T('Excursions en mer', 'Sea excursions') },
  { slug: 'dauphins', label: T('Nage avec dauphins', 'Swimming with dolphins') },
  { slug: 'baleines', label: T('Baleines', 'Whale watching') },
  { slug: 'ile-aux-cerfs', label: T('Île aux Cerfs', 'Île aux Cerfs') },
  { slug: 'tortues', label: T('Tortues géantes', 'Giant turtles') },
  { slug: 'exclusives', label: T('Activités exclusives', 'Exclusive activities') },
  { slug: 'tout-compris', label: T('Tours tout compris', 'All-inclusive tours') },
  { slug: 'snorkeling', label: T('Snorkeling', 'Snorkelling') },
  { slug: 'randonnee', label: T('Randonnée', 'Hiking') },
  { slug: 'marche-sous-marine', label: T('Marche sous-marine', 'Underwater walk') },
];

const fact = (fr: string, en: string, vfr: string, ven: string): Fact => ({ label: T(fr, en), value: T(vfr, ven) });

const F = {
  duration: (vfr: string, ven: string) => fact('Durée', 'Duration', vfr, ven),
  type: (vfr: string, ven: string) => fact('Type', 'Type', vfr, ven),
  pickup: (vfr: string, ven: string) => fact('Rendez-vous', 'Meeting point', vfr, ven),
  start: (vfr: string, ven: string) => fact('Départ', 'Start', vfr, ven),
  ideal: (vfr: string, ven: string) => fact('Idéal pour', 'Best for', vfr, ven),
};

const HOTEL = T('Prise en charge et retour à l’hôtel', 'Hotel pick-up and drop-off');
const PRIVATE_TAXI = T('Véhicule privé climatisé avec chauffeur', 'Private air-conditioned vehicle with driver');

const BRING_LAND = [
  T('Chaussures de marche confortables', 'Comfortable walking shoes'),
  T('Crème solaire et chapeau', 'Sunscreen and a hat'),
  T('Eau et appareil photo', 'Water and a camera'),
];
const BRING_SEA = [
  T('Maillot de bain et serviette', 'Swimsuit and towel'),
  T('Crème solaire, lunettes de soleil et chapeau', 'Sunscreen, sunglasses and a hat'),
  T('Protection étanche pour téléphone ou appareil photo', 'Waterproof protection for phone or camera'),
];

/** Circuit : forfait de 3 jours (le seul forfait multi-jours du site de référence) */
export const CIRCUITS: Circuit[] = [
  {
    slug: 'forfait-3-jours',
    name: T('Forfait 3 jours : Nord, Sud et Sud-Ouest', '3-day package: North, South and South-West'),
    description: T(
      'Un forfait pour découvrir l’île à votre rythme : trois journées privées consacrées au Nord, au Sud et au Sud-Ouest, avec transport en taxi ou minibus et prise en charge à l’hôtel. Les trois jours n’ont pas besoin d’être consécutifs : intercalez plages, sorties en mer ou détente entre deux visites.',
      'A package to discover the island at your own pace: three private days dedicated to the North, South and South-West, with taxi or minibus transport and hotel pick-up. The three days do not need to be consecutive: fit in beach time, sea trips or relaxation between sightseeing days.',
    ),
    route: [T('Nord', 'North'), T('Sud', 'South'), T('Sud-Ouest', 'South-West')],
    days: 3,
    tag: T('Terre', 'Land'),
    price: 396,
    priceNote: T('Tarif du forfait de 3 journées privées (site de référence)', 'Price of the 3 private days package (reference site)'),
    image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=1000',
    gallery: ['https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=1000', 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=700', 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=700', 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=1200'],
    facts: [
      F.duration('3 jours (environ 8 h chacun)', '3 days (about 8 h each)'),
      F.type('Circuit privé et flexible', 'Private, flexible tour'),
      fact('Transport', 'Transport', 'Taxi ou minibus privé', 'Private taxi or minibus'),
      fact('Planification', 'Scheduling', 'Jours non consécutifs possibles', 'Days need not be consecutive'),
    ],
    highlights: [
      T('Trois régions en trois journées : Nord, Sud, Sud-Ouest', 'Three regions in three days: North, South, South-West'),
      T('Rythme libre : passez plus de temps là où vous le souhaitez, ou sautez un arrêt', 'Free pace: spend more time where you like, or skip a stop'),
      T('Option : nage avec les dauphins sauvages (partie partagée, sauf mise à niveau privée)', 'Optional wild dolphin swim add-on (shared unless upgraded to private)'),
      T('Idéal pour une première découverte de l’île', 'A great first overview of the island'),
    ],
    itinerary: [
      {
        title: T('Jour 1 · Le Nord', 'Day 1 · The North'),
        text: T('Jardin botanique de Pamplemousses, Port-Louis, Marché Central, Caudan Waterfront et L’Aventure du Sucre : jardins, histoire du sucre, marchés et vie de la capitale.', 'Pamplemousses Botanical Garden, Port Louis, the Central Market, Caudan Waterfront and L’Aventure du Sucre: gardens, sugar heritage, markets and capital-city life.'),
      },
      {
        title: T('Jour 2 · Le Sud', 'Day 2 · The South'),
        text: T('Usine de thé de Bois Chéri, parc naturel La Vanille, Gris Gris, La Roche qui Pleure et points de vue sur la côte sauvage du sud.', 'Bois Chéri Tea Factory, La Vanille Nature Park, Gris Gris, La Roche qui Pleure and viewpoints along the wild south coast.'),
      },
      {
        title: T('Jour 3 · Le Sud-Ouest', 'Day 3 · The South-West'),
        text: T('Trou aux Cerfs, Grand Bassin, parc national des Gorges de la Rivière Noire, chutes d’Alexandra, cascade de Chamarel et Terre des Sept Couleurs.', 'Trou aux Cerfs, Grand Bassin, Black River Gorges National Park, Alexandra Falls, Chamarel Waterfall and the Seven Coloured Earth.'),
      },
    ],
    included: [T('Transport privé en taxi ou minibus', 'Private taxi or minibus transport'), HOTEL, T('Itinéraire régional pour chaque journée', 'Regional itinerary for each day')],
    notIncluded: [T('Frais d’entrée aux sites (Chamarel, etc.)', 'Entrance fees (Chamarel, etc.)'), T('Repas', 'Meals'), T('Dépenses personnelles', 'Personal expenses')],
    notes: [
      T('Les jours de visite peuvent être espacés pour laisser place à la plage ou aux sorties en mer.', 'Tour days can be spread out to leave room for beach time or sea trips.'),
      T('Le Grand Bassin peut ne pas être accessible en février ou mars (pèlerinage de Maha Shivaratree).', 'Grand Bassin may not be accessible in February or March (Maha Shivaratree pilgrimage).'),
    ],
  },
];

/** Excursions : contenu d'après le site de référence ; prix renseigné seulement quand il est connu */
export const EXCURSIONS: Excursion[] = [
  // ───── Terrestres ─────
  {
    slug: 'tour-prive-nord', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=700',
    price: 132,
    name: T('Tour privé du Nord', 'Private North Day Tour'),
    place: T('Port-Louis, Pamplemousses, Château de Labourdonnais', 'Port Louis, Pamplemousses, Château de Labourdonnais'),
    description: T(
      'L’incontournable tour du Nord : quatre sites emblématiques en une journée d’environ 8 heures, avec chauffeur privé et prise en charge à l’hôtel. Vous visitez chaque lieu à votre rythme pendant que le chauffeur vous attend.',
      'The iconic North tour: four beloved attractions in one day of about 8 hours, with a private driver and hotel pick-up. You explore each place at your own pace while the driver waits for you.',
    ),
    slots: ['09:00'],
    facts: [
      F.duration('Environ 8 h (journée)', 'About 8 hours (full day)'),
      F.type('Visite privée avec chauffeur', 'Private sightseeing tour with driver'),
      F.pickup('Hôtel, partout à Maurice', 'Your hotel, anywhere in Mauritius'),
      F.ideal('Premières visites, familles, couples, croisiéristes', 'First-time visitors, families, couples, cruise passengers'),
    ],
    highlights: [
      T('Jardin botanique de Pamplemousses et ses nénuphars géants', 'Pamplemousses Botanical Garden and its giant waterlilies'),
      T('L’Aventure du Sucre : histoire du sucre et dégustation de rhums', 'L’Aventure du Sucre: sugar history and rum tasting'),
      T('Château de Labourdonnais, jardin, tortues géantes et distillerie', 'Château de Labourdonnais, gardens, giant tortoises and distillery'),
      T('Port-Louis : marché, Caudan Waterfront, Citadelle', 'Port Louis: market, Caudan Waterfront, the Citadel'),
    ],
    stops: [
      { title: T('Jardin botanique de Pamplemousses', 'Pamplemousses Botanical Garden'), text: T('Nénuphars géants, 85 variétés de palmiers du monde entier, épices et plantes médicinales, espèces endémiques et importées.', 'Giant waterlilies, 85 varieties of palm trees from around the world, spices and medicinal plants, endemic and imported species.') },
      { title: T('L’Aventure du Sucre', 'L’Aventure du Sucre (Sugar Museum)'), text: T('Un musée dans une ancienne usine : histoire du sucre, de l’île et de l’esclavage, avec dégustation de sucres et de rhums locaux.', 'A museum in an old sugar factory: the history of sugar, the island and slavery, with tastings of local sugars and rums.') },
      { title: T('Château de Labourdonnais', 'Château de Labourdonnais'), text: T('Demeure coloniale restaurée (1859), verger, jardin d’oiseaux, tortues géantes, visite de la distillerie et dégustation de rhum au bar.', 'Restored colonial mansion (1859), orchard, bird garden, giant tortoises, a distillery tour and rum tasting at the bar.') },
      { title: T('Port-Louis', 'Port Louis'), text: T('Le bazar historique (1828), le Caudan Waterfront, la mosquée Jummah, le Blue Penny Museum, l’Aapravasi Ghat (UNESCO) et un arrêt à la Citadelle.', 'The historic bazaar (1828), the Caudan Waterfront, Jummah Mosque, Blue Penny Museum, Aapravasi Ghat (UNESCO) and a stop at the Citadel.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Rythme et itinéraire flexibles', 'Flexible pacing and itinerary')],
    excluded: [T('Frais d’entrée aux sites', 'Entrance fees to attractions'), T('Déjeuner (formule tout compris disponible)', 'Lunch (all-inclusive version available)')],
    notes: [
      T('Prévoyez un répulsif anti-moustiques pour le château.', 'Bring mosquito spray for the château.'),
      T('Le flash est interdit à l’intérieur du château.', 'Flash photography is not allowed inside the château.'),
    ],
    bring: [...BRING_LAND],
  },
  {
    slug: 'tour-prive-sud-ouest', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=700',
    price: 132,
    name: T('Tour privé du Sud-Ouest', 'Private South West Day Tour'),
    place: T('Trou aux Cerfs, Grand Bassin, Chamarel', 'Trou aux Cerfs, Grand Bassin, Chamarel'),
    description: T(
      'Une journée privée dans l’intérieur montagneux de l’île : cratère volcanique, lac sacré hindou, parc national et Terre des Sept Couleurs. Le chauffeur vient vous chercher à l’hôtel et vous attend à chaque arrêt.',
      'A private day through the island’s mountainous interior: a volcanic crater, a sacred Hindu lake, a national park and the Seven Coloured Earth. The driver picks you up at your hotel and waits at each stop.',
    ),
    facts: [
      F.duration('Environ 8 h (journée)', 'About 8 hours (full day)'),
      F.type('Visite privée avec chauffeur', 'Private sightseeing tour with driver'),
      F.pickup('Hôtel, partout à Maurice', 'Your hotel, anywhere in Mauritius'),
      F.ideal('Amoureux de nature, couples, familles, premières visites', 'Nature lovers, couples, families, first-time visitors'),
    ],
    highlights: [
      T('Panorama à 360° depuis le cratère du Trou aux Cerfs', '360° views from the Trou aux Cerfs crater'),
      T('Grand Bassin, lac de cratère sacré, et statue de Shiva', 'Grand Bassin, a sacred crater lake, and the Shiva statue'),
      T('Gorges de la Rivière Noire et chutes d’Alexandra', 'Black River Gorges and Alexandra Falls'),
      T('Chamarel : Terre des Sept Couleurs et cascade', 'Chamarel: Seven Coloured Earth and waterfall'),
    ],
    stops: [
      { title: T('Trou aux Cerfs', 'Trou aux Cerfs'), text: T('Promenade autour du cratère d’un volcan endormi culminant à environ 600 m, avec vue panoramique par temps clair.', 'A stroll around the crater of a dormant volcano at about 600 m, with panoramic views on clear days.') },
      { title: T('Mare-aux-Vacoas et Grand Bassin', 'Mare-aux-Vacoas and Grand Bassin'), text: T('Passage devant le plus grand réservoir de l’île, puis visite des temples autour du lac sacré, de la haute statue de Shiva et du plus haut temple. Attention aux singes.', 'Drive past the island’s largest reservoir, then visit the temples around the sacred lake, the tall Shiva statue and the highest temple. Watch out for monkeys.') },
      { title: T('Gorges de la Rivière Noire', 'Black River Gorges National Park'), text: T('Plus grand parc national de Maurice (6 754 ha), faune et flore endémiques, arrêt aux chutes et au point de vue d’Alexandra.', 'The largest national park in Mauritius (6,754 ha), endemic flora and fauna, with a stop at Alexandra Falls and viewpoint.') },
      { title: T('Chamarel', 'Chamarel'), text: T('Les dunes aux sept couleurs, la cascade de Chamarel, la plus célèbre du pays, et l’enclos des tortues géantes.', 'The seven coloured dunes, Chamarel Waterfall, the most famous in the country, and the giant tortoise pens.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Rythme et itinéraire flexibles', 'Flexible pacing and itinerary')],
    excluded: [T('Droit d’entrée à Chamarel', 'Chamarel entrance fee'), T('Déjeuner', 'Lunch')],
    notes: [T('L’arrêt au Grand Bassin peut être impossible en février ou mars (pèlerinage de Maha Shivaratree).', 'The Grand Bassin stop may not be possible in February or March (Maha Shivaratree pilgrimage).')],
    bring: [...BRING_LAND],
  },
  {
    slug: 'tour-prive-sud', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=1200',
    price: 132,
    name: T('Tour privé du Sud', 'Private South Day Tour'),
    place: T('Bois Chéri, La Vanille, Gris Gris', 'Bois Chéri, La Vanille, Gris Gris'),
    description: T(
      'Le Sud montre un visage plus vert et plus sauvage de Maurice : patrimoine du thé, parc naturel, falaises battues par les vagues et points de vue sur la côte. Une journée privée avec prise en charge à l’hôtel.',
      'The South shows a greener, wilder side of Mauritius: tea heritage, a nature park, wave-battered cliffs and coastal viewpoints. A private day with hotel pick-up.',
    ),
    facts: [
      F.duration('Environ 8 h (journée)', 'About 8 hours (full day)'),
      F.type('Visite privée avec chauffeur', 'Private sightseeing tour with driver'),
      F.pickup('Hôtel, partout à Maurice', 'Your hotel, anywhere in Mauritius'),
      F.ideal('Nature, familles, photographes, amateurs de thé', 'Nature lovers, families, photographers, tea lovers'),
    ],
    highlights: [
      T('Usine de thé de Bois Chéri', 'Bois Chéri Tea Factory'),
      T('Parc naturel La Vanille', 'La Vanille Nature Park'),
      T('Gris Gris et La Roche qui Pleure', 'Gris Gris and La Roche qui Pleure'),
    ],
    stops: [
      { title: T('Bois Chéri', 'Bois Chéri Tea Factory'), text: T('Patrimoine du thé et paysages de plantation.', 'Tea heritage and plantation scenery.') },
      { title: T('La Vanille Nature Park', 'La Vanille Nature Park'), text: T('Faune et attractions de plantation.', 'Wildlife and plantation attractions.') },
      { title: T('Côte sauvage du Sud', 'The wild south coast'), text: T('Gris Gris, La Roche qui Pleure et points de vue côtiers.', 'Gris Gris, La Roche qui Pleure and coastal viewpoints.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Rythme et itinéraire flexibles', 'Flexible pacing and itinerary')],
    excluded: [T('Frais d’entrée aux sites', 'Entrance fees to attractions'), T('Déjeuner', 'Lunch')],
    notes: [],
    bring: [...BRING_LAND],
  },

  // ───── Dauphins ─────
  {
    slug: 'dauphins-volcans', category: 'dauphins', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['terrestres'],
    price: 204, private: 549, priceNote: T('Tarif relevé pour le 5 décembre 2026', 'Price shown for 5 December 2026'),
    slots: ['07:30'],
    name: T('Dauphins et merveilles volcaniques', 'Dolphins & Mauritius Volcanic Wonders'),
    place: T('Tamarin Bay, Trou aux Cerfs, Chamarel', 'Tamarin Bay, Trou aux Cerfs, Chamarel'),
    description: T(
      'Une journée complète sans stress : nage avec les dauphins sauvages le matin en pleine mer, puis volcan endormi, lac de cratère, gorges, cascades et Terre des Sept Couleurs, en véhicule climatisé avec chauffeur.',
      'A stress-free full day: swimming with wild dolphins in the open sea in the morning, then a dormant volcano, a crater lake, gorges, waterfalls and the Seven Coloured Earth, in an air-conditioned vehicle with a friendly driver.',
    ),
    facts: [
      F.duration('Jusqu’à 8 h', 'Up to 8 hours'),
      F.start('07:30 sur la côte ouest (prise en charge entre 5 h 30 et 6 h 30)', '7:30 am on the west coast (pick-up typically 5:30–6:30 am)'),
      F.type('Privé, sauf la partie nage avec les dauphins', 'Private, except for the swimming with wild dolphins'),
      F.pickup('Votre hôtel', 'Your hotel'),
    ],
    highlights: [
      T('Rencontre de 2 h 30 avec les dauphins sauvages en pleine mer', 'A 2.5-hour encounter with wild dolphins in the open sea'),
      T('Promenade autour du cratère du Trou aux Cerfs et vue panoramique', 'A stroll around the Trou aux Cerfs crater with panoramic views'),
      T('Grand Bassin et temples hindous autour du lac sacré', 'Grand Bassin and the Hindu temples around the sacred lake'),
      T('Gorges de la Rivière Noire, chutes d’Alexandra, Chamarel', 'Black River Gorges, Alexandra Falls, Chamarel'),
    ],
    stops: [
      { title: T('Nage avec les dauphins sauvages', 'Swimming with wild dolphins'), text: T('Briefing par les skippers à bord du speedboat, puis cap sur Tamarin Bay. Les skippers vous accompagnent dans l’eau à votre tour. Selon le temps restant, arrêt à The Aquarium (corail et poissons tropicaux).', 'A briefing from the skippers aboard the speedboat, then on to Tamarin Bay. Skippers accompany you in the water when it is your turn. Depending on time left, a stop at The Aquarium (coral and tropical fish).') },
      { title: T('Trou aux Cerfs', 'Trou aux Cerfs'), text: T('Vue à 360° depuis ce volcan endormi d’environ 600 m, par temps clair.', '360° views from this dormant volcano of around 600 m, on clear days.') },
      { title: T('Mare-aux-Vacoas et Grand Bassin', 'Mare-aux-Vacoas and Grand Bassin'), text: T('Le plus grand réservoir de l’île, puis le lac de cratère sacré pour les hindous, la statue de Shiva et le plus haut temple.', 'The island’s largest reservoir, then the crater lake sacred to Hindus, the Shiva statue and the highest temple.') },
      { title: T('Gorges de la Rivière Noire', 'Black River Gorges National Park'), text: T('Traversée du parc et de la Plaine des Champagnes, arrêt aux chutes et au point de vue d’Alexandra.', 'Drive through the park and Plaine des Champagnes, stopping at Alexandra Falls and viewpoint.') },
      { title: T('Chamarel', 'Chamarel'), text: T('Les sept dunes colorées, la cascade de Chamarel et l’enclos des tortues géantes.', 'The seven coloured dunes, Chamarel Falls and the giant tortoise pens.') },
    ],
    included: [
      T('Rencontre de 2 h 30 avec les dauphins sauvages en pleine mer', 'A 2.5-hour encounter with wild dolphins in the open sea'),
      T('Snorkeling près du récif (équipement fourni)', 'Snorkelling near the coral reef (gear provided)'),
      T('Chauffeur qualifié et licencié', 'Fully licensed, qualified driver'),
      T('Taxi, minibus ou car climatisé et assuré', 'Air-conditioned and insured taxi, minibus or coach'),
      T('Transfert privé aller-retour depuis l’hôtel', 'Private transfer to and from your hotel'),
      T('Temps d’attente et frais de parking', 'Waiting time and parking fees'),
    ],
    excluded: [T('Droit d’entrée à Chamarel (vous pouvez l’ignorer)', 'Chamarel entrance fee (you can skip it)'), T('Déjeuner et snacks', 'Lunch or snacks')],
    notes: [
      T('Partie dauphins déconseillée aux femmes enceintes ; enfants de moins de 12 ans accompagnés.', 'The dolphin portion is not recommended for pregnant women; children under 12 must be accompanied.'),
      T('Dauphins vus dans plus de 90 % des cas. Sinon, une seconde sortie en bateau est offerte (transport non inclus). Pas de remboursement une fois l’activité réalisée.', 'Dolphins are seen in 90%+ of cases. If not, a second boat outing is offered free of charge (transport not included). No refund once the activity is completed.'),
      T('Vous confirmez l’heure exacte de prise en charge par e-mail dans les 3 jours suivant la réservation.', 'You receive a second email within three days with your exact pick-up time.'),
      T('Vous choisissez le temps passé à chaque site : selon votre rythme, tous les arrêts ne seront peut-être pas possibles. Arrêt déjeuner possible.', 'You choose how long to spend at each stop; depending on your pace you may not see every attraction. You can stop for lunch.'),
      T('Si le retour se fait ailleurs qu’à l’hôtel, précisez-le dans les notes : un supplément peut s’appliquer.', 'If your drop-off is not your hotel, say so in the notes: an extra cost may apply.'),
    ],
    bring: [...BRING_SEA],
  },
  {
    slug: 'nage-avec-les-dauphins', category: 'dauphins', kind: 'mer', duration: 'half', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['en-mer'],
    price: 179, private: 524,
    name: T('Nage avec les dauphins sauvages', 'Swimming with wild dolphins'),
    place: T('Tamarin Bay, Rivière Noire', 'Tamarin Bay, Black River'),
    description: T(
      'Observez et nagez près des dauphins dans leur habitat naturel, au large de la côte ouest. Départ tôt le matin depuis la région de Tamarin Bay, à bord d’un speedboat, avec des skippers expérimentés.',
      'Watch and swim alongside dolphins in their natural habitat off the west coast. An early-morning departure from the Tamarin Bay area aboard a speedboat, led by experienced skippers.',
    ),
    facts: [
      F.duration('2 h 30', '2.5 hours'),
      F.start('Tôt le matin, côte ouest', 'Early morning, west coast'),
      F.type('Speedboat ; option bateau 100 % privé', 'Speedboat; fully private boat option'),
      F.pickup('Hôtel, B&B ou appartement', 'Your hotel, B&B or apartment'),
      F.ideal('Familles, couples, non-nageurs, premiers snorkelers', 'Families, couples, non-swimmers, first-time snorkellers'),
    ],
    highlights: [
      T('Dauphins à long bec et grands dauphins, fréquents toute l’année', 'Spinner and bottlenose dolphins, commonly seen all year round'),
      T('Accessible aux débutants : gilets fournis et guides dans l’eau', 'Beginner-friendly: life jackets provided and guides in the water'),
      T('Possible de rester à bord et d’observer depuis le bateau', 'You can stay on board and watch from the boat'),
    ],
    stops: [
      { title: T('Prise en charge et briefing', 'Pick-up and briefing'), text: T('Départ tôt, puis consignes de sécurité avant d’embarquer sur le speedboat.', 'An early start, then a safety briefing before boarding the speedboat.') },
      { title: T('À la recherche des dauphins', 'Searching for dolphins'), text: T('Observation depuis le bateau, puis mise à l’eau avec équipement de snorkeling pour nager près d’eux, dans le respect des animaux.', 'Observation from the boat, then entering the water with snorkelling gear to swim near them, respecting the animals.') },
      { title: T('Arrêts snorkeling (selon la formule)', 'Snorkelling stops (depending on the option)'), text: T('Récifs, lagons ou sites voisins ; options Crystal Rock, Île aux Bénitiers ou barbecue.', 'Reefs, lagoons or nearby spots; options include Crystal Rock, Île aux Bénitiers or a barbecue lunch.') },
    ],
    included: [T('Transfert privé aller-retour pour votre groupe', 'Private transfer to and from your accommodation for your group'), T('Sortie en speedboat avec skipper', 'Speedboat trip with skipper'), T('Briefing de sécurité et gilets de sauvetage', 'Safety briefing and life jackets'), T('Équipement de snorkeling', 'Snorkelling equipment')],
    excluded: [],
    notes: [
      T('Les dauphins sont des animaux sauvages : les observations ne peuvent pas être garanties.', 'Dolphins are wild animals: sightings cannot be guaranteed.'),
      T('Les départs du matin sont recommandés : mer plus calme, dauphins plus actifs, meilleure visibilité.', 'Morning departures are recommended: calmer sea, more active dolphins, better visibility.'),
      T('Combinaisons possibles : baleines, déjeuner à l’Île aux Bénitiers, bateau privé.', 'Combinations available: whale watching, lunch on Île aux Bénitiers, private boat.'),
    ],
    bring: [...BRING_SEA],
  },

  // ───── Baleines ─────
  {
    slug: 'observation-des-baleines', category: 'baleines', kind: 'mer', duration: 'half', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['dauphins', 'en-mer'],
    price: 80, private: 660, slots: ['07:00'],
    priceNote: T('Dès 80 € (137 € avec transport privé en option). Privé : 660 € pour le groupe (6 personnes maximum).', 'From €80 (€137 with optional private transport). Private: €660 for the group (max 6 guests).'),
    name: T('Dauphins et observation des baleines', 'Wild dolphins and whale watching'),
    place: T('Côte ouest, pleine mer', 'West coast, open sea'),
    description: T(
      'Une matinée au large de la côte ouest : nage avec les dauphins sauvages, puis observation des baleines à bosse ou des cachalots en pleine mer, à l’extérieur du lagon, avec des bateaux plus grands et plus puissants.',
      'A morning off the west coast: swimming with wild dolphins, then watching humpback or sperm whales in the open sea, outside the lagoon, on larger, more powerful boats.',
    ),
    facts: [
      F.duration('Environ 4 à 5 h (7 h – 12 h)', 'Approximately 4–5 hours (7am – 12pm)'),
      fact('Chances d’observation', 'Chance of sightings', 'Environ 60 à 70 % par jour', 'About 60–70% on any given day'),
      fact('Meilleure saison', 'Best season', 'Juillet à novembre (baleines à bosse)', 'July to November (humpbacks)'),
      F.type('Sortie en pleine mer ; option privée (6 pers. max)', 'Open-sea trip; private option (max 6 guests)'),
    ],
    highlights: [
      T('Matinée avec les dauphins sauvages, puis observation des baleines (selon la saison)', 'A morning with wild dolphins, then whale watching (seasonal)'),
      T('Baleines à bosse de 12 à 16 m, de juillet à novembre', 'Humpback whales of 12–16 m, July to November'),
      T('Cachalots visibles toute l’année', 'Sperm whales can be seen all year round'),
    ],
    stops: [
      { title: T('Nage avec les dauphins', 'Swimming with dolphins'), text: T('Observation et nage avec les dauphins sauvages le long de la côte ouest.', 'Watching and swimming with wild dolphins along the west coast.') },
      { title: T('Observation des baleines', 'Whale watching'), text: T('Sortie hors du lagon à la recherche de baleines à bosse ou de cachalots.', 'Heading outside the lagoon in search of humpback or sperm whales.') },
    ],
    included: [T('Sortie en bateau avec équipage', 'Boat trip with crew'), T('Transport privé en option (prix selon l’option choisie)', 'Optional private transportation (price depends on the option chosen)')],
    excluded: [],
    notes: [
      T('La durée peut varier selon le comportement des animaux.', 'The duration may vary depending on the animals’ behaviour.'),
      T('Déconseillé aux femmes enceintes et aux enfants de moins de 3 ans (sortie en pleine mer).', 'Not recommended for pregnant women or children under 3 (open-sea trip).'),
    ],
    bring: [...BRING_SEA],
  },

  // ───── Île aux Cerfs ─────
  {
    slug: 'ile-aux-cerfs-catamaran', category: 'ile-aux-cerfs', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7450373/pexels-photo-7450373.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['en-mer'],
    price: 206, slots: ['09:00'],
    name: T('Île aux Cerfs en catamaran', 'Île aux Cerfs catamaran cruise'),
    place: T('Côte est, Trou d’Eau Douce', 'East coast, Trou d’Eau Douce'),
    description: T(
      'Une journée de navigation tranquille dans les lagons de la côte est, avec la cascade de Grand River Sud-Est, baignade et snorkeling, barbecue et boissons à bord, puis temps libre sur l’Île aux Cerfs.',
      'A relaxed day sailing through the east coast lagoons, with the Grand River South East waterfall, swimming and snorkelling, a BBQ lunch and drinks on board, then free time on Île aux Cerfs.',
    ),
    facts: [
      F.duration('7 h (9 h – 16 h)', '7 hours (9am – 4pm)'),
      F.start('Trou d’Eau Douce, côte est', 'Trou d’Eau Douce, east coast'),
      F.type('Croisière en catamaran', 'Catamaran cruise'),
      F.ideal('Couples, lunes de miel, familles, groupes', 'Couples, honeymooners, families, groups'),
    ],
    highlights: [
      T('Navigation dans les lagons turquoise de la côte est', 'Sailing through the turquoise east coast lagoons'),
      T('Cascade de Grand River Sud-Est (GRSE)', 'Grand River South East Waterfall (GRSE)'),
      T('Plages de sable blanc de l’Île aux Cerfs', 'White sandy beaches of Île aux Cerfs'),
    ],
    stops: [
      { title: T('Navigation dans les lagons', 'Lagoon sailing'), text: T('Vues sur la côte, musique tropicale et ambiance détendue à bord.', 'Coastal views, tropical music and a relaxed atmosphere on board.') },
      { title: T('Cascade GRSE', 'GRSE Waterfall'), text: T('Visite d’une rivière bordée de végétation tropicale ; singes et roussettes parfois visibles.', 'A visit to a river lined with tropical vegetation; monkeys and fruit bats can sometimes be spotted.') },
      { title: T('Baignade et snorkeling', 'Swimming and snorkelling'), text: T('Arrêts dans des zones de récif : poissons tropicaux et coraux.', 'Stops in reef areas: tropical fish and coral.') },
      { title: T('Barbecue à bord', 'BBQ lunch on board'), text: T('Poisson ou poulet grillé, salades, pain à l’ail, fruits tropicaux et boissons.', 'Grilled fish or chicken, salads, garlic bread, tropical fruit and drinks.') },
      { title: T('Temps libre sur l’île', 'Free time on the island'), text: T('Plage, baignade, balade ; activités nautiques en option sur place.', 'Beach, swimming, walking; optional water sports on the island.') },
    ],
    included: [T('Croisière en catamaran', 'Catamaran cruise'), T('Barbecue et boissons (eau, softs, jus, bière, rhum, vin)', 'BBQ lunch and drinks (water, soft drinks, juices, beer, rum, wine)'), T('Prise en charge et retour privés à l’hôtel', 'Private hotel pick-up and drop-off')],
    excluded: [T('Activités nautiques optionnelles sur l’île (parachute ascensionnel, bouée tractée, marche sous-marine…)', 'Optional water sports on the island (parasailing, tube rides, undersea walk…)')],
    notes: [T('Le catamaran est plus lent et plus tranquille que le speedboat.', 'The catamaran is slower and more relaxed than the speedboat.')],
    bring: [
      T('Maillot de bain, serviette et sandales', 'Swimwear, towel and sandals'),
      T('Crème solaire, lunettes de soleil et chapeau', 'Sunscreen, sunglasses and a hat'),
      T('Étui étanche pour téléphone ou appareil photo', 'Waterproof camera or phone case'),
    ],
  },
  {
    slug: 'ile-aux-cerfs-speedboat', category: 'ile-aux-cerfs', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7836849/pexels-photo-7836849.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['en-mer'],
    price: 198, private: 555,
    name: T('Île aux Cerfs en speedboat', 'Île aux Cerfs speedboat excursion'),
    place: T('Côte est, Trou d’Eau Douce', 'East coast, Trou d’Eau Douce'),
    description: T(
      'La version rapide et dynamique : transferts en speedboat pour explorer davantage du lagon du sud-est, avec la cascade GRSE, barbecue et boissons, baignade et temps de plage sur l’Île aux Cerfs.',
      'The faster, more active version: speedboat transfers to explore more of the south-east lagoon, with the GRSE waterfall, a BBQ lunch and drinks, swimming and beach time on Île aux Cerfs.',
    ),
    facts: [
      F.duration('6 h', '6 hours'),
      F.start('Trou d’Eau Douce, côte est', 'Trou d’Eau Douce, east coast'),
      F.type('Speedboat ; option 100 % privée', 'Speedboat; fully private option'),
      F.pickup('Hôtel', 'Your hotel'),
    ],
    highlights: [
      T('Transferts rapides entre les sites du lagon', 'Quick transfers between lagoon attractions'),
      T('Cascade de Grand River Sud-Est', 'Grand River South East Waterfall'),
      T('Déjeuner et boissons inclus, avec temps de plage', 'Lunch and drinks included, with beach time'),
      T('Singes et roussettes parfois visibles près de la cascade', 'Monkeys and fruit bats can sometimes be spotted near the waterfall'),
    ],
    stops: [
      { title: T('Traversée en speedboat', 'Speedboat crossing'), text: T('Croisière dans le lagon jusqu’à l’Île aux Cerfs.', 'Lagoon cruising to Île aux Cerfs.') },
      { title: T('Cascade GRSE', 'GRSE Waterfall'), text: T('Escale dans le cadre naturel de Grand River Sud-Est.', 'A stop in the natural setting of Grand River South East.') },
      { title: T('Barbecue et plage', 'BBQ lunch and beach'), text: T('Déjeuner, baignade et temps libre sur l’île.', 'Lunch, swimming and free time on the island.') },
    ],
    included: [T('Transferts en speedboat', 'Speedboat transfers'), T('Barbecue et boissons', 'BBQ lunch and drinks'), T('Prise en charge et retour à l’hôtel', 'Hotel pick-up and drop-off')],
    excluded: [T('Activités nautiques optionnelles sur l’île', 'Optional water sports on the island')],
    notes: [],
    bring: [...BRING_SEA],
  },

  // ───── En mer ─────
  {
    slug: 'ile-aux-cerfs-multi-iles', category: 'en-mer', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7450373/pexels-photo-7450373.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['ile-aux-cerfs', 'snorkeling'],
    price: 232, private: 655,
    name: T('Excursion 5 îles avec Île aux Cerfs', '5 Islands excursion including Île aux Cerfs'),
    place: T('Côte sud-est, lagon', 'South-east coast, lagoon'),
    description: T(
      'Une journée d’îles en îles dans un lagon cristallin, avec snorkeling sur des sites coralliens, histoire et nature, puis barbecue fraîchement préparé sur l’Île aux Cerfs.',
      'A day hopping between islands across a crystal-clear lagoon, with snorkelling at coral sites, history and nature, followed by a freshly prepared barbecue on Île aux Cerfs.',
    ),
    facts: [
      F.duration('6 h', '6 hours'),
      F.type('Tout compris ; option 100 % privée', 'All inclusive; fully private option'),
      F.pickup('Hôtel', 'Your hotel'),
      F.ideal('Curieux de nature et d’histoire, familles, couples', 'Nature and history fans, families, couples'),
    ],
    highlights: [
      T('5 îles au large des côtes sud-est et est, dont l’Île aux Cerfs', '5 islands off the south-east and east coasts, including Île aux Cerfs'),
      T('Snorkeling sur des sites de récif', 'Snorkelling at reef sites'),
      T('Barbecue sur l’Île aux Cerfs', 'Barbecue on Île aux Cerfs'),
    ],
    stops: [
      { title: T('Île aux Aigrettes', 'Île aux Aigrettes'), text: T('Arrêt à proximité de cette réserve naturelle.', 'A stop near this nature reserve.') },
      { title: T('Île au Phare et Île de la Passe', 'Lighthouse Island and Île de la Passe'), text: T('Îlots chargés d’histoire dans le lagon.', 'Islets rich in history in the lagoon.') },
      { title: T('Snorkeling sur le récif', 'Reef snorkelling'), text: T('Poissons tropicaux et formations coralliennes.', 'Tropical fish and coral formations.') },
      { title: T('Barbecue sur l’Île aux Cerfs', 'Barbecue on Île aux Cerfs'), text: T('Déjeuner puis temps de plage.', 'Lunch, then beach time.') },
    ],
    included: [T('Excursion en bateau', 'Boat excursion'), T('Déjeuner et boissons', 'Lunch and drinks'), T('Prise en charge et retour à l’hôtel', 'Hotel pick-up and drop-off')],
    excluded: [],
    notes: [],
    bring: [...BRING_SEA],
  },

  // ───── Randonnée ─────
  {
    slug: 'randonnee-le-morne-brabant', category: 'randonnee', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=700',
    price: 207,
    name: T('Randonnée au Morne Brabant', 'Le Morne Brabant hike'),
    place: T('Le Morne, côte sud-ouest', 'Le Morne, south-west coast'),
    description: T(
      'L’une des randonnées les plus emblématiques de Maurice, sur un site classé à l’UNESCO. Le sommet offre des vues spectaculaires sur le lagon, la côte et l’océan Indien ; la montagne est aussi liée à l’histoire de l’esclavage.',
      'One of the most iconic hikes in Mauritius, on a UNESCO World Heritage site. The summit offers spectacular views of the lagoon, coastline and Indian Ocean; the mountain is also tied to the island’s history of slavery.',
    ),
    facts: [
      fact('Difficulté', 'Difficulty', 'Exigeante près du sommet', 'Challenging near the top'),
      F.type('Randonnée guidée', 'Guided hike'),
      F.pickup('Hôtel', 'Your hotel'),
      F.ideal('Voyageurs actifs, photographes', 'Active travellers, photographers'),
    ],
    highlights: [T('Site du patrimoine mondial de l’UNESCO', 'UNESCO World Heritage site'), T('Vues sur le lagon et la côte', 'Views over the lagoon and coastline')],
    stops: [
      { title: T('Briefing et montée', 'Briefing and climb'), text: T('Consignes de sécurité, puis ascension avec un guide expérimenté.', 'Safety briefing, then the climb with an experienced guide.') },
      { title: T('Sommet', 'Summit'), text: T('Panorama sur le lagon et l’océan Indien.', 'Panoramic views over the lagoon and the Indian Ocean.') },
    ],
    included: [T('Guide de randonnée', 'Hiking guide'), T('Briefing de sécurité', 'Safety briefing'), T('Prise en charge et retour à l’hôtel', 'Hotel pick-up and drop-off')],
    excluded: [],
    notes: [T('Collations ou rafraîchissements selon l’excursion choisie.', 'Snacks or refreshments depending on the selected tour.')],
    bring: [
      T('Chaussures de randonnée et vêtements légers', 'Hiking shoes and lightweight clothing'),
      T('Eau, crème solaire, lunettes, chapeau', 'Water, sunscreen, sunglasses, hat'),
      T('Répulsif anti-insectes et petit sac à dos', 'Insect repellent and a small backpack'),
    ],
  },
  {
    slug: 'randonnee-tamarind-falls', category: 'randonnee', kind: 'terre', duration: 'half', image: 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=1200',
    price: 197,
    name: T('Randonnée aux chutes de Tamarin (7 cascades)', 'Tamarind Falls (7 Cascades) hike'),
    place: T('Tamarind Falls, centre-ouest', 'Tamarind Falls, centre-west'),
    description: T(
      'Un trek guidé à travers la forêt tropicale, les rivières et les bassins naturels, jusqu’aux chutes en cascade. Selon les conditions, il est parfois possible de se baigner dans les bassins.',
      'A guided trek through tropical forest, rivers and natural pools, up to the cascading falls. Depending on conditions, you can sometimes swim in the natural basins.',
    ),
    facts: [
      fact('Difficulté', 'Difficulty', 'Selon le parcours choisi', 'Depending on the selected route'),
      F.type('Randonnée guidée', 'Guided hike'),
      F.pickup('Hôtel', 'Your hotel'),
      F.ideal('Nature, aventure, photographes', 'Nature, adventure, photographers'),
    ],
    highlights: [T('Cascades et bassins naturels', 'Waterfalls and natural pools'), T('Forêt tropicale et rivières', 'Tropical forest and rivers')],
    stops: [
      { title: T('Sentier forestier', 'Forest trail'), text: T('Marche à travers la forêt et le long des rivières.', 'A walk through the forest and along the rivers.') },
      { title: T('Cascades', 'The cascades'), text: T('Photos des chutes et baignade éventuelle dans les bassins.', 'Photos of the falls and a possible swim in the pools.') },
    ],
    included: [T('Guide de randonnée', 'Hiking guide'), T('Briefing de sécurité', 'Safety briefing'), T('Prise en charge et retour à l’hôtel', 'Hotel pick-up and drop-off')],
    excluded: [],
    notes: [T('Prévoyez maillot de bain et serviette pour les bassins naturels.', 'Bring swimwear and a towel for the natural pools.')],
    bring: [
      T('Chaussures de randonnée et vêtements légers', 'Hiking shoes and lightweight clothing'),
      T('Eau, crème solaire, lunettes, chapeau', 'Water, sunscreen, sunglasses, hat'),
      T('Maillot de bain et serviette', 'Swimsuit and towel'),
    ],
  },

  // ───── Tout compris / exclusives ─────
  {
    slug: 'tour-tout-compris-nord', category: 'tout-compris', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=700',
    price: 209,
    also: ['terrestres'],
    name: T('Tour du Nord tout compris', 'All-inclusive North tour'),
    place: T('Port-Louis, Pamplemousses', 'Port Louis, Pamplemousses'),
    description: T(
      'Le tour privé du Nord avec déjeuner local et droits d’entrée inclus : jardin botanique, musée du sucre, château et Port-Louis, sans mauvaise surprise.',
      'The private North tour with a local lunch and entrance fees included: botanical garden, sugar museum, château and Port Louis, with no surprises.',
    ),
    slots: ['09:00'],
    facts: [
      F.duration('Environ 8 h (journée)', 'About 8 hours (full day)'),
      F.type('Visite privée avec chauffeur', 'Private sightseeing tour with driver'),
      F.pickup('Hôtel', 'Your hotel'),
      fact('Repas', 'Meals', 'Déjeuner mauricien de 3 plats', '3-course Mauritian lunch'),
    ],
    highlights: [T('Déjeuner local avec entrée, plat, dessert et boissons sans alcool', 'Local lunch with appetizer, main course, dessert and soft drinks'), T('Tous les droits d’entrée inclus', 'All entrance fees included')],
    stops: [
      { title: T('Pamplemousses et L’Aventure du Sucre', 'Pamplemousses and L’Aventure du Sucre'), text: T('Jardin botanique et musée du sucre.', 'The botanical garden and the sugar museum.') },
      { title: T('Château de Labourdonnais', 'Château de Labourdonnais'), text: T('Demeure coloniale, jardin et distillerie.', 'Colonial mansion, gardens and distillery.') },
      { title: T('Port-Louis', 'Port Louis'), text: T('Marché, Caudan Waterfront et points de vue.', 'The market, Caudan Waterfront and viewpoints.') },
    ],
    included: [T('Tour privé du Nord', 'Private tour of the North'), HOTEL, T('Déjeuner local de 3 plats avec boissons sans alcool', 'Local 3-course lunch with soft drinks'), T('Tous les droits d’entrée', 'All entrance fees')],
    excluded: [],
    notes: [],
    bring: [...BRING_LAND],
  },

  // ───── À compléter : informations moins détaillées ─────
  {
    slug: 'tortues-geantes-nord', category: 'tortues', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7450373/pexels-photo-7450373.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['snorkeling'],
    price: 178, private: 329,
    name: T('Snorkeling avec les tortues et le Nord', 'Snorkelling with giant turtles and the North'),
    place: T('Côte nord-ouest, Église rouge, Pamplemousses, Port-Louis', 'North-west coast, Red Church, Pamplemousses, Port Louis'),
    description: T(
      'Une sortie en bateau depuis la côte nord-ouest pour nager avec les tortues géantes dans l’océan Indien, puis une visite du Nord : l’Église rouge, le jardin de Pamplemousses et Port-Louis.',
      'A boat ride from the north-west coast to snorkel with giant turtles in the Indian Ocean, followed by a tour of the North: the Red Church, Pamplemousses Garden and Port Louis.',
    ),
    facts: [
      F.duration('Jusqu’à 8 h', 'Up to 8 hours'),
      F.type('Privé, sauf la partie nage avec les tortues ; option 100 % privée', 'Private except for the turtle swim; fully private option'),
      F.pickup('Votre hôtel', 'Your hotel'),
      fact('Option privée', 'Private option', 'Bateau privé, snorkeling inclus', 'Private boat, snorkelling included'),
    ],
    highlights: [
      T('Sortie en bateau depuis la côte nord-ouest', 'A boat ride from the north-west coast'),
      T('Snorkeling avec les tortues géantes dans l’océan Indien', 'Snorkelling with giant turtles in the Indian Ocean'),
      T('Photos devant Notre-Dame Auxiliatrice (l’Église rouge)', 'Photos at Notre Dame Auxiliatrice (the Red Church)'),
      T('Jardin botanique de Pamplemousses et Port-Louis', 'Pamplemousses Botanical Garden and Port Louis'),
    ],
    stops: [
      { title: T('Snorkeling avec les tortues', 'Snorkelling with giant turtles'), text: T('Départ en bateau depuis la côte nord-ouest.', 'Boat departure from the north-west coast.') },
      { title: T('Notre-Dame Auxiliatrice', 'Notre Dame Auxiliatrice (Red Church)'), text: T('Arrêt photo devant l’église rouge.', 'A photo stop at the red church.') },
      { title: T('Pamplemousses et Port-Louis', 'Pamplemousses and Port Louis'), text: T('Jardin botanique, puis la capitale.', 'The botanical garden, then the capital.') },
    ],
    included: [T('Sortie en bateau et snorkeling avec les tortues', 'Boat trip and snorkelling with turtles'), PRIVATE_TAXI, HOTEL],
    excluded: [],
    notes: [T('Tarif privé : bateau privé pour la nage avec les tortues, en plus du tour privé du Nord.', 'Private price: a private boat for the turtle swim, in addition to the private North tour.')],
    bring: [...BRING_SEA],
  },
  {
    slug: 'tortues-4-plages-nord', category: 'tortues', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7836849/pexels-photo-7836849.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['snorkeling'],
    price: 178,
    name: T('Snorkeling avec les tortues et 4 plages du Nord', 'Snorkelling with giant turtles and 4 northern beaches'),
    place: T('Côte nord-ouest, plages du Nord', 'North-west coast, northern beaches'),
    description: T(
      'Snorkeling avec les tortues géantes depuis un bateau parti de la côte nord-ouest, puis une journée sur jusqu’à 4 belles plages du nord de l’île.',
      'Snorkelling with giant turtles from a boat leaving the north-west coast, followed by a day visiting up to 4 stunning beaches in the north of the island.',
    ),
    facts: [
      F.duration('Jusqu’à 8 h', 'Up to 8 hours'),
      F.type('Privé, sauf la partie nage avec les tortues', 'Private except for the turtle swim'),
      F.pickup('Votre hôtel', 'Your hotel'),
    ],
    highlights: [T('Sortie en bateau depuis la côte nord-ouest', 'A boat ride from the north-west coast'), T('Snorkeling avec les tortues géantes', 'Snorkelling with giant turtles'), T('Jusqu’à 4 plages du nord', 'Up to 4 northern beaches')],
    stops: [
      { title: T('Snorkeling avec les tortues', 'Snorkelling with giant turtles'), text: T('Sortie en bateau depuis la côte nord-ouest.', 'A boat trip from the north-west coast.') },
      { title: T('Plages du Nord', 'Northern beaches'), text: T('Jusqu’à 4 plages, en véhicule privé.', 'Up to 4 beaches, by private vehicle.') },
    ],
    included: [T('Sortie en bateau et snorkeling', 'Boat trip and snorkelling'), PRIVATE_TAXI, HOTEL],
    excluded: [],
    notes: [],
    bring: [...BRING_SEA],
  },
  {
    slug: 'sud-blue-bay-snorkeling', category: 'snorkeling', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7836849/pexels-photo-7836849.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['terrestres'],
    price: 169,
    name: T('Tour du Sud : Blue Bay en bateau à fond de verre, snorkeling et rhum', 'South day tour with Blue Bay glass bottom boat, snorkelling and rum tasting'),
    place: T('Blue Bay, La Vanille', 'Blue Bay, La Vanille'),
    description: T(
      'Explorez le parc marin de Blue Bay, sans doute le meilleur site de snorkeling de Maurice, en bateau à fond de verre, puis visitez la réserve naturelle de La Vanille avec une dégustation de rhum.',
      'Explore Blue Bay Marine Park, arguably the best snorkelling location in Mauritius, by glass bottom boat, then visit La Vanille Nature Reserve and enjoy a rum tasting.',
    ),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Visite privée avec chauffeur', 'Private tour with driver'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [
      T('Parc marin de Blue Bay en bateau à fond de verre', 'Blue Bay Marine Park by glass bottom boat'),
      T('Poissons tropicaux colorés et formations coralliennes en snorkeling', 'Colourful tropical fish and diverse coral formations while snorkelling'),
      T('Réserve naturelle de La Vanille et dégustation de rhum', 'La Vanille Nature Reserve and a rum tasting'),
    ],
    stops: [
      { title: T('Blue Bay', 'Blue Bay Marine Park'), text: T('Bateau à fond de verre, puis snorkeling dans le parc marin.', 'Glass bottom boat, then snorkelling in the marine park.') },
      { title: T('La Vanille', 'La Vanille Nature Reserve'), text: T('Visite de la réserve et dégustation de rhum.', 'A visit to the reserve and a rum tasting.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Bateau à fond de verre et snorkeling à Blue Bay', 'Glass bottom boat and snorkelling at Blue Bay')],
    excluded: [],
    notes: [],
    bring: [...BRING_SEA],
  },
  {
    slug: 'eco-tour-aigrettes', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=1200',
    price: 192,
    name: T('Éco-tour : Île aux Aigrettes, Blue Bay, La Vanille et Gris Gris', 'Eco tour: Île aux Aigrettes, Blue Bay, La Vanille and Gris Gris'),
    place: T('Sud-est et sud de l’île', 'South-east and south of the island'),
    description: T(
      'Une journée nature dans le sud-est et le sud : randonnée dans la réserve naturelle de l’Île aux Aigrettes, plage de sable blanc de Blue Bay, parc naturel La Vanille et Gris Gris.',
      'A nature day in the south-east and south: hiking around the Île aux Aigrettes Nature Reserve, the white sandy beach of Blue Bay, La Vanille Nature Park and Gris Gris.',
    ),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Privé, sauf la partie Île aux Aigrettes', 'Private except for the Île aux Aigrettes portion'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [
      T('Randonnée dans la réserve de l’Île aux Aigrettes', 'Hike around the Île aux Aigrettes Nature Reserve'),
      T('Plage de sable blanc de Blue Bay', 'The white sandy beach of Blue Bay'),
      T('La Vanille Nature Park et Gris Gris', 'La Vanille Nature Park and Gris Gris'),
    ],
    stops: [
      { title: T('Île aux Aigrettes', 'Île aux Aigrettes'), text: T('Randonnée dans la réserve naturelle.', 'A hike around the nature reserve.') },
      { title: T('Blue Bay', 'Blue Bay'), text: T('Temps libre sur la plage de sable blanc.', 'Free time on the white sandy beach.') },
      { title: T('La Vanille et Gris Gris', 'La Vanille and Gris Gris'), text: T('Parc naturel, puis la côte sauvage du sud.', 'The nature park, then the wild south coast.') },
    ],
    included: [PRIVATE_TAXI, HOTEL],
    excluded: [],
    notes: [],
    bring: [...BRING_LAND],
  },
  {
    slug: 'marche-sous-marine-nord', category: 'marche-sous-marine', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['en-mer'],
    price: 211,
    name: T('Marche sous-marine et plages du Nord', 'Underwater sea walk and northern beaches'),
    place: T('Nord de l’île', 'North of the island'),
    description: T(
      'Marchez au fond de la mer coiffé d’un casque qui permet de respirer, puis profitez des plages du Nord, avec transport depuis votre hôtel. Le temps passé sous l’eau est d’environ 10 à 12 minutes.',
      'Walk on the seabed wearing a helmet that lets you breathe, then enjoy the beaches of the North, with transportation from your hotel. Time spent underwater is about 10–12 minutes.',
    ),
    facts: [F.duration('8 h', '8 hours'), fact('Sous l’eau', 'Underwater', 'Environ 10 à 12 minutes', 'About 10–12 minutes'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [
      T('La célèbre marche sous-marine, au fond de la mer', 'The famous underwater sea walk on the seabed'),
      T('Casque pour respirer sans savoir plonger', 'A helmet to breathe, no diving skills needed'),
      T('Plages du Nord et transport depuis l’hôtel', 'Northern beaches and hotel transportation'),
    ],
    stops: [
      { title: T('Marche sous-marine', 'Underwater sea walk'), text: T('Briefing, puis marche sur le fond avec casque (environ 10 à 12 minutes).', 'A briefing, then a walk on the seabed with a helmet (about 10–12 minutes).') },
      { title: T('Plages du Nord', 'Northern beaches'), text: T('Détente sur les plages du nord de l’île.', 'Relaxing on the beaches of the north.') },
    ],
    included: [T('Marche sous-marine avec casque', 'Underwater sea walk with helmet'), T('Transport, prise en charge et retour à l’hôtel', 'Transportation, hotel pick-up and drop-off')],
    excluded: [],
    notes: [],
    bring: [...BRING_SEA],
  },
  {
    slug: 'dauphins-ile-aux-benitiers', category: 'dauphins', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['en-mer'],
    price: 215, private: 559, slots: ['07:30'],
    name: T('Nage avec les dauphins et déjeuner à l’Île aux Bénitiers', 'Swimming with wild dolphins and lunch on Benitiers Island'),
    place: T('Côte ouest, Île aux Bénitiers', 'West coast, Benitiers Island'),
    description: T(
      'Une journée sur la côte ouest de 7 h 30 à 14 h 30 : 2 heures de nage avec les dauphins sauvages, snorkeling dans une eau claire et déjeuner sur l’Île aux Bénitiers, avec transfert privé depuis votre hébergement.',
      'A day on the west coast from 7:30am to 2:30pm: 2 hours swimming with wild dolphins, snorkelling in clear waters and lunch on Benitiers Island, with a private transfer from your accommodation.',
    ),
    facts: [F.duration('7 h (7 h 30 – 14 h 30)', '7 hours (7:30am – 2:30pm)'), F.type('Excursion en bateau ; option 100 % privée', 'Boat excursion; fully private option'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [
      T('Transfert privé aller-retour depuis votre hébergement', 'Private transfer to and from your accommodation'),
      T('2 heures de nage avec les dauphins sauvages', '2 hours swimming with wild dolphins'),
      T('Snorkeling et déjeuner sur l’Île aux Bénitiers', 'Snorkelling and lunch on Benitiers Island'),
    ],
    stops: [
      { title: T('Nage avec les dauphins', 'Swimming with dolphins'), text: T('2 heures en mer avec les dauphins sauvages dans leur milieu naturel.', '2 hours at sea with wild dolphins in their natural environment.') },
      { title: T('Snorkeling', 'Snorkelling'), text: T('Baignade dans une eau claire.', 'Swimming in clear waters.') },
      { title: T('Déjeuner sur l’Île aux Bénitiers', 'Lunch on Benitiers Island'), text: T('Pause déjeuner sur l’îlot avant le retour.', 'A lunch break on the islet before heading back.') },
    ],
    included: [T('Transfert privé aller-retour', 'Private transfer to and from your accommodation'), T('Sortie en bateau et 2 h avec les dauphins', 'Boat trip and 2 h with dolphins'), T('Déjeuner sur l’Île aux Bénitiers', 'Lunch on Benitiers Island')],
    excluded: [],
    notes: [T('Les dauphins sont sauvages : les observations ne peuvent pas être garanties.', 'Dolphins are wild animals: sightings cannot be guaranteed.')],
    bring: [...BRING_SEA],
  },
  {
    slug: 'nature-discovery', category: 'dauphins', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7450260/pexels-photo-7450260.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['terrestres', 'tortues'],
    price: 204,
    name: T('Découverte nature : dauphins, tortues géantes, crocodiles et sud sauvage', 'Nature Discovery: dolphins, giant tortoises, crocodiles and the wild south'),
    place: T('Côte ouest et sud sauvage', 'West coast and the wild south'),
    description: T(
      'Une journée complète sans stress : nage avec les dauphins sauvages en pleine mer, puis tortues géantes, crocodiles et découverte du sud sauvage de Maurice, en véhicule climatisé avec chauffeur.',
      'A stress-free full day: swimming with wild dolphins in the open sea, then giant tortoises, crocodiles and a discovery of the wild south of Mauritius, in an air-conditioned vehicle with a friendly driver.',
    ),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Privé, sauf la partie nage avec les dauphins', 'Private except for the swimming with wild dolphins'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [T('Nage avec les dauphins sauvages en pleine mer', 'Swimming with wild dolphins in the open sea'), T('Tortues géantes et crocodiles', 'Giant tortoises and crocodiles'), T('Découverte du sud sauvage', 'Exploring the wild south')],
    stops: [
      { title: T('Dauphins sauvages', 'Wild dolphins'), text: T('Sortie en mer le matin pour nager avec les dauphins.', 'A morning trip to sea to swim with the dolphins.') },
      { title: T('Tortues géantes et crocodiles', 'Giant tortoises and crocodiles'), text: T('Visite en véhicule privé.', 'A visit by private vehicle.') },
      { title: T('Le sud sauvage', 'The wild south'), text: T('Paysages et côte du sud de l’île.', 'Landscapes and coast of the island’s south.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Sortie en mer avec les dauphins', 'Boat trip with the dolphins')],
    excluded: [],
    notes: [T('Partie dauphins déconseillée aux femmes enceintes ; enfants de moins de 12 ans accompagnés.', 'The dolphin portion is not recommended for pregnant women; children under 12 must be accompanied.')],
    bring: [...BRING_SEA],
  },
  {
    slug: 'dauphins-plages-nord', category: 'dauphins', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['terrestres'],
    price: 204,
    name: T('Nage avec les dauphins et 4 plages du Nord', 'Swimming with wild dolphins and 4 northern beaches'),
    place: T('Côte ouest et plages du Nord', 'West coast and northern beaches'),
    description: T(
      'Nage avec les dauphins sauvages en pleine mer le matin, puis visite de 4 belles plages du nord de Maurice, en véhicule climatisé avec chauffeur.',
      'Swim with wild dolphins in the open sea in the morning, then visit 4 beautiful beaches in the north of Mauritius, in an air-conditioned vehicle with a friendly driver.',
    ),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Privé, sauf la partie nage avec les dauphins', 'Private except for the swimming with wild dolphins'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [T('Nage avec les dauphins sauvages en pleine mer', 'Swimming with wild dolphins in the open sea'), T('4 plages du nord de l’île', '4 beaches in the north of the island')],
    stops: [
      { title: T('Dauphins sauvages', 'Wild dolphins'), text: T('Sortie en mer le matin.', 'A trip to sea in the morning.') },
      { title: T('4 plages du Nord', '4 northern beaches'), text: T('Baignade et détente en véhicule privé.', 'Swimming and relaxing, by private vehicle.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Sortie en mer avec les dauphins', 'Boat trip with the dolphins')],
    excluded: [],
    notes: [T('Partie dauphins déconseillée aux femmes enceintes ; enfants de moins de 12 ans accompagnés.', 'The dolphin portion is not recommended for pregnant women; children under 12 must be accompanied.')],
    bring: [...BRING_SEA],
  },
  {
    slug: 'tout-compris-tortues-nord', category: 'tout-compris', kind: 'mer', duration: 'full', image: 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['tortues', 'snorkeling'],
    price: 208,
    name: T('Tout compris : tortues et Nord, avec déjeuner local et entrées', 'All inclusive: turtles and North day tour with local lunch and entrance fees'),
    place: T('Côte nord-ouest, Pamplemousses', 'North-west coast, Pamplemousses'),
    description: T(
      'Une journée complète en véhicule climatisé avec déjeuner mauricien local et droits d’entrée inclus : snorkeling avec les tortues géantes, Église rouge et jardin botanique de Pamplemousses.',
      'A full day in an air-conditioned vehicle with a local Mauritian lunch and entrance fees included: snorkelling with giant turtles, the Red Church and Pamplemousses Garden.',
    ),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Privé, sauf la partie nage avec les tortues', 'Private except for the swimming with giant turtles'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [T('Déjeuner mauricien local et droits d’entrée inclus', 'Local Mauritian lunch and entrance fees included'), T('Snorkeling avec les tortues géantes', 'Snorkelling with giant turtles'), T('Église rouge et jardin de Pamplemousses', 'The Red Church and Pamplemousses Garden')],
    stops: [
      { title: T('Tortues géantes', 'Giant turtles'), text: T('Snorkeling en mer depuis la côte nord-ouest.', 'Snorkelling at sea from the north-west coast.') },
      { title: T('Église rouge et Pamplemousses', 'Red Church and Pamplemousses'), text: T('Arrêt photo, puis jardin botanique.', 'A photo stop, then the botanical garden.') },
      { title: T('Déjeuner local', 'Local lunch'), text: T('Repas mauricien inclus.', 'Mauritian meal included.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Déjeuner mauricien local', 'Local Mauritian lunch'), T('Droits d’entrée', 'Entrance fees')],
    excluded: [],
    notes: [],
    bring: [...BRING_SEA],
  },

  // ───── Ajouts d'après les pages du site de référence ─────
  {
    slug: 'tout-compris-sud-ouest', category: 'tout-compris', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['terrestres'], price: 187,
    name: T('Sud-Ouest tout compris : déjeuner local et entrées', 'All-inclusive Southwest day tour with local lunch and entrance fees'),
    place: T('Trou aux Cerfs, Grand Bassin, Chamarel', 'Trou aux Cerfs, Grand Bassin, Chamarel'),
    description: T('Le tour privé du Sud-Ouest avec déjeuner mauricien local et droits d’entrée inclus : cratère, lac sacré, gorges de la Rivière Noire et Chamarel, sans frais à prévoir sur place.', 'The private Southwest tour with a local Mauritian lunch and entrance fees included: crater, sacred lake, Black River Gorges and Chamarel, with nothing extra to pay on the day.'),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Visite privée avec chauffeur', 'Private sightseeing tour with driver'), F.pickup('Votre hôtel', 'Your hotel'), fact('Repas', 'Meals', 'Déjeuner mauricien local', 'Local Mauritian lunch')],
    highlights: [T('Déjeuner local et droits d’entrée inclus', 'Local lunch and entrance fees included'), T('Promenade autour du cratère d’un volcan endormi, panorama de l’île', 'A stroll around a dormant volcano crater with views over the island'), T('Grand Bassin, Gorges de la Rivière Noire et Chamarel', 'Grand Bassin, Black River Gorges and Chamarel')],
    stops: [
      { title: T('Trou aux Cerfs et Grand Bassin', 'Trou aux Cerfs and Grand Bassin'), text: T('Cratère volcanique, lac sacré hindou et temples.', 'Volcanic crater, sacred Hindu lake and temples.') },
      { title: T('Gorges de la Rivière Noire', 'Black River Gorges'), text: T('Points de vue et chutes d’Alexandra.', 'Viewpoints and Alexandra Falls.') },
      { title: T('Chamarel', 'Chamarel'), text: T('Terre des Sept Couleurs et cascade, déjeuner local.', 'Seven Coloured Earth and waterfall, local lunch.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Déjeuner mauricien local', 'Local Mauritian lunch'), T('Droits d’entrée', 'Entrance fees')],
    excluded: [T('Dégustation de rhum (voir la formule avec rhum)', 'Rum tasting (see the rum tasting version)')],
    notes: [T('Le Grand Bassin peut ne pas être accessible en février ou mars (pèlerinage de Maha Shivaratree).', 'Grand Bassin may not be accessible in February or March (Maha Shivaratree pilgrimage).')],
    bring: [...BRING_LAND],
  },
  {
    slug: 'tout-compris-sud-ouest-rhum', category: 'tout-compris', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['terrestres'], price: 205,
    name: T('Sud-Ouest tout compris avec dégustation de rhum', 'All-inclusive Southwest tour with local lunch and rum tasting'),
    place: T('Trou aux Cerfs, Grand Bassin, Chamarel', 'Trou aux Cerfs, Grand Bassin, Chamarel'),
    description: T('La formule tout compris du Sud-Ouest, avec en plus une dégustation de rhum : déjeuner mauricien local et droits d’entrée inclus.', 'The all-inclusive Southwest tour with a rum tasting on top: local Mauritian lunch and entrance fees included.'),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Visite privée avec chauffeur', 'Private sightseeing tour with driver'), F.pickup('Votre hôtel', 'Your hotel'), fact('Repas', 'Meals', 'Déjeuner local et dégustation de rhum', 'Local lunch and rum tasting')],
    highlights: [T('Déjeuner local, dégustation de rhum et droits d’entrée inclus', 'Local lunch, rum tasting and entrance fees included'), T('Culture hindoue au lac sacré de Grand Bassin', 'Hindu culture at the Grand Bassin sacred lake'), T('Trou aux Cerfs, Gorges de la Rivière Noire et Chamarel', 'Trou aux Cerfs, Black River Gorges and Chamarel')],
    stops: [
      { title: T('Trou aux Cerfs et Grand Bassin', 'Trou aux Cerfs and Grand Bassin'), text: T('Cratère volcanique, lac sacré hindou et temples.', 'Volcanic crater, sacred Hindu lake and temples.') },
      { title: T('Gorges de la Rivière Noire et Chamarel', 'Black River Gorges and Chamarel'), text: T('Points de vue, Terre des Sept Couleurs et cascade.', 'Viewpoints, Seven Coloured Earth and waterfall.') },
      { title: T('Déjeuner et rhum', 'Lunch and rum'), text: T('Repas mauricien local et dégustation de rhum.', 'Local Mauritian meal and rum tasting.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Déjeuner mauricien local', 'Local Mauritian lunch'), T('Dégustation de rhum', 'Rum tasting'), T('Droits d’entrée', 'Entrance fees')],
    excluded: [],
    notes: [T('Le Grand Bassin peut ne pas être accessible en février ou mars (pèlerinage de Maha Shivaratree).', 'Grand Bassin may not be accessible in February or March (Maha Shivaratree pilgrimage).')],
    bring: [...BRING_LAND],
  },
  {
    slug: 'aventure-vallee-des-couleurs', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=1200',
    price: 132,
    name: T('Tour aventure : Vallée des Couleurs, La Vanille, Gris Gris', 'Adventure tour: La Vallée des Couleurs, La Vanille, Gris Gris'),
    place: T('Sud de l’île', 'South of the island'),
    description: T('Une journée privée mêlant parcs naturels et côte sauvage, avec des activités optionnelles à La Vallée des Couleurs (quad, tyrolienne et plus).', 'A private day mixing nature parks and the wild coast, with optional activities at La Vallée des Couleurs (quad biking, zip lining and more).'),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Visite privée avec chauffeur', 'Private tour with driver'), F.pickup('Votre hôtel', 'Your hotel'), F.ideal('Aventuriers, familles', 'Adventure seekers, families')],
    highlights: [T('Activités optionnelles à La Vallée des Couleurs : quad, tyrolienne…', 'Optional activities at La Vallée des Couleurs: quad biking, zip lining…'), T('Parc naturel La Vanille', 'La Vanille Nature Park'), T('Gris Gris et La Roche qui Pleure', 'Gris Gris and La Roche qui Pleure')],
    stops: [
      { title: T('La Vallée des Couleurs', 'La Vallée des Couleurs'), text: T('Parc naturel, avec activités payantes en option.', 'Nature park, with optional paid activities.') },
      { title: T('La Vanille', 'La Vanille Nature Park'), text: T('Faune et plantation.', 'Wildlife and plantation.') },
      { title: T('Gris Gris et La Roche qui Pleure', 'Gris Gris and La Roche qui Pleure'), text: T('Falaises et points de vue sur la côte sud.', 'Cliffs and viewpoints along the south coast.') },
    ],
    included: [PRIVATE_TAXI, HOTEL, T('Itinéraire flexible', 'Flexible itinerary')],
    excluded: [T('Activités optionnelles payantes (quad, tyrolienne…)', 'Optional paid activities (quad biking, zip lining…)'), T('Déjeuner et droits d’entrée', 'Lunch and entrance fees')],
    notes: [], bring: [...BRING_LAND],
  },
  {
    slug: 'plages-du-nord', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=700',
    price: 132,
    name: T('Les 4 plages du Nord', 'The 4 northern beaches'),
    place: T('Trou aux Biches, Mont Choisy, La Cuvette, Péreybère', 'Trou aux Biches, Mont Choisy, La Cuvette, Pereybere'),
    description: T('Une journée de détente et de baignade sur quatre des plus belles plages de Maurice, en véhicule privé climatisé avec chauffeur.', 'A day of relaxing and swimming at four of the most beautiful beaches in Mauritius, in a private air-conditioned vehicle with a driver.'),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Visite privée avec chauffeur', 'Private tour with driver'), F.pickup('Votre hôtel', 'Your hotel'), F.ideal('Détente, familles, couples', 'Relaxing, families, couples')],
    highlights: [T('Trou aux Biches, Mont Choisy, La Cuvette et Péreybère', 'Trou aux Biches, Mont Choisy, La Cuvette and Pereybere'), T('Baignade et temps libre à chaque plage', 'Swimming and free time at each beach')],
    stops: [
      { title: T('Trou aux Biches et Mont Choisy', 'Trou aux Biches and Mont Choisy'), text: T('Longues plages de sable blanc.', 'Long white-sand beaches.') },
      { title: T('La Cuvette et Péreybère', 'La Cuvette and Pereybere'), text: T('Criques et plage animée du nord.', 'Coves and a lively northern beach.') },
    ],
    included: [PRIVATE_TAXI, HOTEL], excluded: [T('Déjeuner', 'Lunch')], notes: [],
    bring: [T('Maillot de bain et serviette', 'Swimsuit and towel'), T('Crème solaire et chapeau', 'Sunscreen and a hat')],
  },
  {
    slug: 'tour-artisanat', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.unsplash.com/flagged/photo-1587843734892-d18f1e98e17b?auto=format&fit=crop&q=70&w=1200',
    price: 132,
    name: T('Tour artisanat : thé, rhum, maquettes de bateaux et diamants', 'Craft tour: tea, rum, ship models and diamonds'),
    place: T('Bois Chéri, Saint-Aubin, sud de l’île', 'Bois Chéri, St. Aubin, south of the island'),
    description: T('Un tour culturel privé : usine, plantation et musée du thé de Bois Chéri avec dégustation, rhumerie de Saint-Aubin, atelier artisanal de maquettes de bateaux et musée du diamant.', 'A private cultural tour: the Bois Chéri tea factory, plantation and museum with a tasting, the St. Aubin Rhumerie, an artisanal ship model workshop and the Diamond Museum.'),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Visite privée avec chauffeur', 'Private tour with driver'), F.pickup('Votre hôtel', 'Your hotel'), F.ideal('Culture et savoir-faire locaux', 'Local culture and craftsmanship')],
    highlights: [T('Usine de thé de Bois Chéri avec dégustation', 'Bois Chéri tea factory with a tea tasting'), T('Rhumerie de Saint-Aubin', 'St. Aubin Rhumerie'), T('Atelier de maquettes de bateaux et musée du diamant', 'Ship model workshop and Diamond Museum')],
    stops: [
      { title: T('Bois Chéri', 'Bois Chéri'), text: T('Usine, plantation et musée du thé, avec dégustation.', 'Tea factory, plantation and museum, with a tasting.') },
      { title: T('Saint-Aubin', 'St. Aubin'), text: T('Rhumerie et domaine.', 'Rhumerie and estate.') },
      { title: T('Ateliers et musée', 'Workshop and museum'), text: T('Maquettes de bateaux artisanales et musée du diamant.', 'Artisanal ship models and the Diamond Museum.') },
    ],
    included: [PRIVATE_TAXI, HOTEL], excluded: [T('Droits d’entrée, sauf mention contraire', 'Entrance fees unless specified'), T('Déjeuner', 'Lunch')], notes: [], bring: [...BRING_LAND],
  },
  {
    slug: 'tour-shopping', category: 'terrestres', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836850/pexels-photo-7836850.jpeg?auto=compress&cs=tinysrgb&w=700',
    price: 132,
    name: T('Tour shopping : Port-Louis, Caudan, Bagatelle', 'Shopping tour: Port Louis, Caudan Waterfront, Bagatelle Mall'),
    place: T('Port-Louis, Bagatelle', 'Port Louis, Bagatelle'),
    description: T('Une journée shopping privée : boutiques locales et internationales du centre commercial de Bagatelle, marché central de Port-Louis et Caudan Waterfront.', 'A private shopping day: local and international stores at Bagatelle Mall, the Central Market in Port Louis and the Caudan Waterfront.'),
    facts: [F.duration('Jusqu’à 8 h', 'Up to 8 hours'), F.type('Visite privée avec chauffeur', 'Private tour with driver'), F.pickup('Votre hôtel', 'Your hotel'), F.ideal('Shopping et souvenirs', 'Shopping and souvenirs')],
    highlights: [T('Centre commercial moderne de Bagatelle', 'The modern Bagatelle Mall'), T('Marché central de Port-Louis, en plein air', 'The open-air Central Market in Port Louis'), T('Caudan Waterfront', 'Le Caudan Waterfront')],
    stops: [
      { title: T('Bagatelle', 'Bagatelle Mall'), text: T('Marques locales et internationales.', 'Local and international brands.') },
      { title: T('Port-Louis', 'Port Louis'), text: T('Marché central animé et Caudan Waterfront.', 'The bustling Central Market and the Caudan Waterfront.') },
    ],
    included: [PRIVATE_TAXI, HOTEL], excluded: [T('Déjeuner et achats', 'Lunch and purchases')], notes: [], bring: [T('Chaussures confortables', 'Comfortable shoes'), T('Espèces pour le marché', 'Cash for the market')],
  },
  {
    slug: 'randonnee-morne-maconde-chamarel', category: 'randonnee', kind: 'terre', duration: 'full', image: 'https://images.pexels.com/photos/7836851/pexels-photo-7836851.jpeg?auto=compress&cs=tinysrgb&w=700',
    also: ['terrestres'], price: 207,
    name: T('Aventure : Le Morne, Maconde, Terre des Sept Couleurs et cascade', 'Adventure Instagram tour: hike Le Morne, Maconde, 7-Coloured Earth and waterfall'),
    place: T('Le Morne, Maconde, Chamarel', 'Le Morne, Maconde, Chamarel'),
    description: T('Montée au sommet du Morne Brabant, site UNESCO, panorama sur le lagon, point de vue de Maconde, puis Terre des Sept Couleurs et cascade de Chamarel : les plus beaux décors de photos du Sud-Ouest.', 'Climb to the summit of Le Morne Brabant, a UNESCO site, enjoy views of the lagoon, the Maconde viewpoint, then the Seven Coloured Earth and a waterfall at Chamarel: the south-west’s best photo spots.'),
    facts: [F.duration('8 h', '8 hours'), fact('Difficulté', 'Difficulty', 'Exigeante près du sommet', 'Challenging near the top'), F.type('Randonnée guidée', 'Guided hike'), F.pickup('Votre hôtel', 'Your hotel')],
    highlights: [T('Sommet du Morne Brabant, l’un des deux sites UNESCO de Maurice', 'Summit of Le Morne Brabant, one of only two UNESCO sites in Mauritius'), T('Vues sur le célèbre lagon mauricien', 'Views over the famous Mauritian lagoon'), T('Point de vue de Maconde, où passe la route côtière', 'The Maconde viewpoint, where the coastal road is built'), T('Terre des Sept Couleurs et cascade de Chamarel', 'The 7-Coloured Earth of Chamarel and a waterfall')],
    stops: [
      { title: T('Le Morne Brabant', 'Le Morne Brabant'), text: T('Ascension guidée jusqu’au sommet.', 'Guided climb to the summit.') },
      { title: T('Maconde', 'Maconde'), text: T('Point de vue pittoresque sur la côte.', 'A picturesque viewpoint over the coast.') },
      { title: T('Chamarel', 'Chamarel'), text: T('Terre des Sept Couleurs et cascade.', 'Seven Coloured Earth and a waterfall.') },
    ],
    included: [T('Guide de randonnée', 'Hiking guide'), HOTEL], excluded: [T('Droit d’entrée à Chamarel', 'Chamarel entrance fee'), T('Déjeuner', 'Lunch')], notes: [],
    bring: [T('Chaussures de randonnée et vêtements légers', 'Hiking shoes and lightweight clothing'), T('Eau, crème solaire, lunettes, chapeau', 'Water, sunscreen, sunglasses, hat')],
  },
];

/** Une excursion appartient à une catégorie principale, à des catégories associées,
 *  et à « Activités exclusives » dès qu'une option privée existe. */
export const inCategory = (e: Excursion, slug: string): boolean =>
  e.category === slug || !!e.also?.includes(slug) || (slug === 'exclusives' && e.private !== undefined);

/** Prix de départ affiché sur les cartes */
export const fromPrice = (e: Excursion): number | undefined => e.price;
