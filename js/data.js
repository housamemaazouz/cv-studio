/* ==========================================================================
   CV Atelier — data: sample CV, template registry, option lists
   ========================================================================== */

const CV_STORAGE_KEY = 'cvatelier.cv.v1';
const LETTER_STORAGE_KEY = 'cvatelier.letter.v1';
const APP_VERSION = 1;

/** A realistic, clearly-labelled example profile (placeholder contact details). */
const SAMPLE_CV = {
  version: APP_VERSION,
  isSample: true,
  identity: {
    firstName: 'Yassine',
    lastName: 'El Amrani',
    headline: 'Chargé de relation client',
    photo: ''
  },
  contact: {
    email: 'yassine.elamrani@exemple.ma',
    phone: '+212 6 12 34 56 78',
    city: 'Casablanca',
    country: 'Maroc',
    address: 'Résidence Al Manar, Bd Zerktouni',
    website: 'yassine-elamrani.ma',
    linkedin: 'linkedin.com/in/exemple'
  },
  summary:
    "Chargé de relation client, cinq ans d'expérience en distribution et service. Je prends les demandes du premier contact à la résolution, avec un suivi rigoureux des dossiers et le souci d'une réponse claire. À l'aise sur CRM et tableaux de bord, je cherche un poste où la qualité du service compte autant que le volume.",
  experience: [
    {
      id: 'exp-1',
      role: 'Chargé de relation client',
      company: 'Atlas Distribution',
      city: 'Casablanca',
      start: '2023-03',
      end: '',
      current: true,
      description:
        "Portefeuille de 320 clients professionnels : devis, suivi des commandes, relances.\n40 à 60 demandes par jour (téléphone, e-mail, guichet), 78 % résolues au premier contact.\nTableau de suivi des réclamations : délai de réponse ramené de 5 à 2 jours.\nFormation de deux nouveaux collaborateurs sur le CRM et les procédures de relance."
    },
    {
      id: 'exp-2',
      role: 'Assistant administratif',
      company: 'Cabinet Nour',
      city: 'Casablanca',
      start: '2021-09',
      end: '2023-02',
      current: false,
      description:
        "Suivi de 90 dossiers clients : contrats, échéances, relances, archivage.\nCourriers et comptes rendus de réunion pour l'équipe de direction.\nCoordination des agendas et des déplacements de trois associés."
    },
    {
      id: 'exp-3',
      role: 'Stage — assistant marketing',
      company: 'Agence Medina Digital',
      city: 'Casablanca',
      start: '2021-02',
      end: '2021-07',
      current: false,
      description:
        "Reportings mensuels pour cinq comptes clients.\nContenus courts pour les réseaux sociaux et suivi des publications."
    }
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Licence en gestion des entreprises',
      school: 'Université Hassan II',
      city: 'Casablanca',
      start: '2019',
      end: '2022',
      details: 'Mention bien. Mémoire sur la fidélisation client en distribution de proximité.'
    },
    {
      id: 'edu-2',
      degree: 'Baccalauréat, sciences économiques',
      school: 'Lycée Ibn Batouta',
      city: 'Berrechid',
      start: '',
      end: '2019',
      details: 'Mention très bien.'
    }
  ],
  skills: [
    { id: 'sk-1', name: 'Relation client', level: 5 },
    { id: 'sk-2', name: 'Excel (TCD, formules)', level: 4 },
    { id: 'sk-3', name: 'CRM — HubSpot', level: 3 },
    { id: 'sk-4', name: 'Rédaction professionnelle', level: 4 },
    { id: 'sk-5', name: 'Pack Office', level: 4 },
    { id: 'sk-6', name: 'Gestion des réclamations', level: 4 }
  ],
  languages: [
    { id: 'lg-1', name: 'Arabe', level: 'Langue maternelle' },
    { id: 'lg-2', name: 'Français', level: 'Courant — C1' },
    { id: 'lg-3', name: 'Anglais', level: 'Professionnel — B2' },
    { id: 'lg-4', name: 'Espagnol', level: 'Notions — A2' }
  ],
  projects: [
    {
      id: 'pr-1',
      name: "Refonte du guide d'accueil client",
      url: '',
      description:
        "Guide remis aux nouveaux clients : 24 pages ramenées à 8, vocabulaire simplifié, dix questions fréquentes traitées."
    },
    {
      id: 'pr-2',
      name: 'Tableau de bord des réclamations',
      url: '',
      description:
        "Fichier Excel de suivi : délai de traitement, motifs, répartition par agence. Utilisé par toute l'équipe service."
    }
  ],
  interests: [
    { id: 'in-1', name: 'Basketball' },
    { id: 'in-2', name: 'Photographie argentique' },
    { id: 'in-3', name: 'Cuisine marocaine' },
    { id: 'in-4', name: 'Podcasts économie' }
  ],
  visible: {
    summary: true,
    experience: true,
    education: true,
    skills: true,
    languages: true,
    projects: true,
    interests: true
  },
  settings: {
    template: 'sidebar',
    accent: '#b4623c',
    fonts: 'mix',
    density: 'normal',
    showPhoto: true,
    showLevels: true
  }
};

/** Template registry — id must match a renderer in render.js and a CSS block. */
const TEMPLATES = [
  {
    id: 'sidebar',
    name: 'Atelier',
    tagline: 'Colonne sombre, photo ronde',
    description:
      "Le modèle le plus demandé en service et en commerce : une colonne sombre porte vos coordonnées, vos compétences et vos langues, la colonne claire garde le récit de vos expériences.",
    best: 'Relation client, commerce, gestion',
    tags: ['Populaire', 'Deux colonnes'],
    accentHint: '#b4623c'
  },
  {
    id: 'classic',
    name: 'Classique',
    tagline: 'En-tête centré, filet double',
    description:
      "Une mise en page sobre et institutionnelle, lisible par tous les recruteurs et par les logiciels de tri. Le choix sûr quand vous ne savez pas qui va lire.",
    best: 'Candidatures spontanées, secteurs traditionnels',
    tags: ['Sobre', 'Compatible ATS'],
    accentHint: '#1f3b5c'
  },
  {
    id: 'twocol',
    name: 'Colonnes',
    tagline: 'Nom en grand, rail teinté',
    description:
      "Le nom occupe la largeur, l'expérience reste à gauche et un rail clair à droite regroupe profil, compétences et langues. Beaucoup d'informations sans surcharger.",
    best: 'Profils complets, reconversions',
    tags: ['Équilibré', 'Deux colonnes'],
    accentHint: '#7a5230'
  },
  {
    id: 'minimal',
    name: 'Épuré',
    tagline: 'Grandes marges, petites capitales',
    description:
      "Du blanc, peu de lignes, des intitulés discrets en marge. Le modèle qui laisse respirer un profil senior ou un parcours court.",
    best: 'Design, conseil, candidatures ciblées',
    tags: ['Minimal', 'Aéré'],
    accentHint: '#3f4a44'
  },
  {
    id: 'creative',
    name: 'Créatif',
    tagline: 'Bandeau couleur, frise',
    description:
      "Un bandeau plein, un prénom en grand et une frise pour l'expérience. À réserver aux métiers où la forme compte autant que le fond.",
    best: 'Communication, marketing, création',
    tags: ['Couleur', 'Frise'],
    accentHint: '#a8452f'
  },
  {
    id: 'academic',
    name: 'Académique',
    tagline: 'Sections numérotées, texte justifié',
    description:
      "Une vraie mise en page de CV universitaire : sections numérotées, dates en italique, texte justifié, aucune photo. Conçue pour les candidatures recherche et enseignement.",
    best: 'Recherche, enseignement, candidatures de bourse',
    tags: ['Formel', 'Texte'],
    accentHint: '#4a3f66'
  },
  {
    id: 'compact',
    name: 'Compact',
    tagline: 'Dense, une page garantie',
    description:
      "Tout tient sur une page : en-tête horizontal, intitulés en pastilles, corps en deux colonnes. Pour les parcours longs et les recruteurs pressés.",
    best: 'Parcours de 10 ans et plus, une page exigée',
    tags: ['Une page', 'Dense'],
    accentHint: '#1f4d45'
  }
];

const ACCENT_PRESETS = [
  { name: 'Terracotta', value: '#b4623c' },
  { name: 'Encre', value: '#1f2937' },
  { name: 'Olive', value: '#5d6b3a' },
  { name: 'Bordeaux', value: '#7c2d3a' },
  { name: 'Pétrole', value: '#1f4d45' },
  { name: 'Prune', value: '#4a3f66' },
  { name: 'Sable', value: '#a1783f' },
  { name: 'Graphite', value: '#3f4a44' }
];

const FONT_OPTIONS = [
  { id: 'serif', name: 'Serif — institutionnel' },
  { id: 'sans', name: 'Sans-serif — moderne' },
  { id: 'mix', name: 'Mixte — titres serif, texte sans' }
];

const DENSITY_OPTIONS = [
  { id: 'compact', name: 'Compact' },
  { id: 'normal', name: 'Normal' },
  { id: 'air', name: 'Aéré' }
];

const MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
