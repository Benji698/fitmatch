// Données de démonstration : de faux coachs pour voir l'app remplie
// tant que la base Supabase n'est pas branchée. À supprimer une fois les vraies données en place.
// Les types (la "forme" des données) suivent le MCD : docs/mcd.md.

export type Formation = {
  intitule: string;
  organisme: string;
  annee: number;
  verifiee: boolean; // vérifiée par l'équipe FitMatch (RG09)
};

export type Experience = {
  poste: string;
  structure: string;
  debut: number; // année de début
  fin: number | null; // null = poste actuel
};

export type Formule = {
  libelle: string;
  dureeMinutes: number;
  nbSeances: number;
  prix: number; // en euros
};

export type Avis = {
  auteur: string; // prénom + initiale, jamais le nom complet
  note: number; // de 1 à 5
  commentaire: string;
  date: string; // date au format AAAA-MM-JJ
};

export type Coach = {
  id: string;
  slug: string; // identifiant lisible utilisé dans l'adresse : /coach/lea-martin
  prenom: string;
  nom: string;
  disciplines: string[]; // la première est la discipline principale (RG06)
  presentation: string;
  anneesExperience: number;
  ville: string;
  rayonKm: number;
  lieux: string[];
  publics: string[];
  proVerifie: boolean; // badge "Pro vérifié" : SIRET contrôlé (RG23)
  formations: Formation[];
  experiences: Experience[];
  formules: Formule[];
  avis: Avis[];
};

// Version courte d'un coach, pour les listes. Calculée à partir de la fiche complète.
export type CoachResume = {
  id: string;
  slug: string;
  prenom: string;
  nom: string;
  disciplinePrincipale: string;
  disciplines: string[];
  ville: string;
  note: number | null; // null = pas encore d'avis
  nombreAvis: number;
  prixDepuis: number | null; // prix de la formule la moins chère
  proVerifie: boolean;
  diplomeVerifie: boolean; // au moins une formation vérifiée (RG18)
};

export const COACHS_DEMO: Coach[] = [
  {
    id: '1',
    slug: 'lea-martin',
    prenom: 'Léa',
    nom: 'Martin',
    disciplines: ['Yoga', 'Méditation'],
    presentation:
      'Professeure de yoga vinyasa depuis 7 ans. Des cours accessibles, à ton rythme, pour gagner en souplesse et apaiser le stress.',
    anneesExperience: 7,
    ville: 'Lyon 7e',
    rayonKm: 8,
    lieux: ['À domicile', 'En extérieur', 'En visio'],
    publics: ['Débutants', 'Femmes enceintes', 'Seniors'],
    proVerifie: true,
    formations: [
      { intitule: 'Formation professeur de yoga 500 h', organisme: 'École de yoga de Lyon', annee: 2018, verifiee: true },
      { intitule: 'Yoga prénatal', organisme: 'Institut Prana', annee: 2021, verifiee: false },
    ],
    experiences: [
      { poste: 'Professeure de yoga', structure: 'Studio Lumière, Lyon', debut: 2018, fin: 2022 },
      { poste: 'Professeure indépendante', structure: 'À son compte', debut: 2022, fin: null },
    ],
    formules: [
      { libelle: 'Séance individuelle', dureeMinutes: 60, nbSeances: 1, prix: 45 },
      { libelle: 'Pack 10 séances', dureeMinutes: 60, nbSeances: 10, prix: 400 },
    ],
    avis: [
      { auteur: 'Camille R.', note: 5, commentaire: 'Très pédagogue, je progresse à chaque séance.', date: '2026-11-12' },
      { auteur: 'Julien P.', note: 5, commentaire: 'Parfait pour décrocher après le travail.', date: '2026-10-03' },
      { auteur: 'Inès T.', note: 4, commentaire: 'Super cours en extérieur, horaires un peu justes.', date: '2026-09-21' },
    ],
  },
  {
    id: '2',
    slug: 'karim-benali',
    prenom: 'Karim',
    nom: 'Benali',
    disciplines: ['Musculation', 'Préparation physique'],
    presentation:
      'Coach diplômé BPJEPS. Prise de masse, perte de poids ou reprise du sport : programme sur mesure et bilan chaque mois.',
    anneesExperience: 6,
    ville: 'Villeurbanne',
    rayonKm: 10,
    lieux: ['En salle', 'À domicile'],
    publics: ['Débutants', 'Sportifs confirmés', 'Personnes en surpoids'],
    proVerifie: true,
    formations: [
      { intitule: 'BPJEPS Activités de la forme', organisme: 'CREPS Rhône-Alpes', annee: 2019, verifiee: true },
      { intitule: 'Certificat nutrition sportive', organisme: 'Formasport', annee: 2021, verifiee: true },
    ],
    experiences: [
      { poste: 'Coach en salle', structure: 'Fitness Park Villeurbanne', debut: 2019, fin: 2021 },
      { poste: 'Coach indépendant', structure: 'À son compte', debut: 2021, fin: null },
    ],
    formules: [
      { libelle: 'Séance découverte', dureeMinutes: 45, nbSeances: 1, prix: 25 },
      { libelle: 'Séance individuelle', dureeMinutes: 60, nbSeances: 1, prix: 40 },
      { libelle: 'Pack 12 séances', dureeMinutes: 60, nbSeances: 12, prix: 420 },
    ],
    avis: [
      { auteur: 'Thomas L.', note: 5, commentaire: 'Programme clair et motivant, résultats visibles en 2 mois.', date: '2026-11-28' },
      { auteur: 'Sarah M.', note: 4, commentaire: 'Exigeant mais toujours à l’écoute.', date: '2026-10-15' },
    ],
  },
  {
    id: '3',
    slug: 'sophie-durand',
    prenom: 'Sophie',
    nom: 'Durand',
    disciplines: ['Drainage lymphatique', 'Massage bien-être'],
    presentation:
      'Praticienne en drainage lymphatique manuel. Jambes lourdes, rétention d’eau, récupération : je me déplace chez toi.',
    anneesExperience: 4,
    ville: 'Lyon 3e',
    rayonKm: 6,
    lieux: ['À domicile', 'En cabinet'],
    publics: ['Femmes enceintes', 'Post-partum', 'Sportifs confirmés'],
    proVerifie: false,
    formations: [
      { intitule: 'Drainage lymphatique méthode Vodder', organisme: 'Centre Vodder France', annee: 2022, verifiee: true },
    ],
    experiences: [{ poste: 'Praticienne bien-être', structure: 'Spa Les Terrasses', debut: 2022, fin: null }],
    formules: [
      { libelle: 'Séance drainage', dureeMinutes: 60, nbSeances: 1, prix: 60 },
      { libelle: 'Cure 5 séances', dureeMinutes: 60, nbSeances: 5, prix: 270 },
    ],
    avis: [],
  },
  {
    id: '4',
    slug: 'hugo-moreau',
    prenom: 'Hugo',
    nom: 'Moreau',
    disciplines: ['Course à pied', 'Remise en forme'],
    presentation:
      'Entraîneur d’athlétisme. Du premier 5 km au marathon, je prépare ton plan d’entraînement et je cours avec toi.',
    anneesExperience: 9,
    ville: 'Lyon 6e',
    rayonKm: 12,
    lieux: ['En extérieur', 'En visio'],
    publics: ['Débutants', 'Sportifs confirmés'],
    proVerifie: true,
    formations: [
      { intitule: 'DEJEPS Athlétisme', organisme: 'Fédération française d’athlétisme', annee: 2016, verifiee: true },
    ],
    experiences: [
      { poste: 'Entraîneur', structure: 'Lyon Athlétisme', debut: 2016, fin: null },
    ],
    formules: [
      { libelle: 'Séance collective (4 pers.)', dureeMinutes: 75, nbSeances: 1, prix: 15 },
      { libelle: 'Plan marathon 16 semaines', dureeMinutes: 60, nbSeances: 16, prix: 380 },
    ],
    avis: [
      { auteur: 'Marion D.', note: 5, commentaire: 'Premier semi bouclé grâce à Hugo !', date: '2026-10-30' },
    ],
  },
  {
    id: '5',
    slug: 'nora-lefevre',
    prenom: 'Nora',
    nom: 'Lefèvre',
    disciplines: ['Pilates', 'Stretching'],
    presentation:
      'Pilates sur tapis et posture. Idéal pour renforcer le dos et la sangle abdominale en douceur.',
    anneesExperience: 5,
    ville: 'Lyon 2e',
    rayonKm: 5,
    lieux: ['En cabinet', 'En visio'],
    publics: ['Seniors', 'Post-partum', 'Rééducation et reprise'],
    proVerifie: false,
    formations: [
      { intitule: 'Instructeur Pilates Mat', organisme: 'Polestar Pilates', annee: 2020, verifiee: false },
    ],
    experiences: [{ poste: 'Instructrice Pilates', structure: 'Studio Core, Lyon', debut: 2020, fin: null }],
    formules: [
      { libelle: 'Séance individuelle', dureeMinutes: 55, nbSeances: 1, prix: 50 },
      { libelle: 'Cours en duo', dureeMinutes: 55, nbSeances: 1, prix: 35 },
    ],
    avis: [
      { auteur: 'Hélène B.', note: 5, commentaire: 'Mon mal de dos a nettement diminué.', date: '2026-11-02' },
      { auteur: 'Paul G.', note: 4, commentaire: 'Très bons conseils de posture.', date: '2026-08-19' },
    ],
  },
  {
    id: '6',
    slug: 'yanis-cherif',
    prenom: 'Yanis',
    nom: 'Chérif',
    disciplines: ['Boxe anglaise', 'Self-défense'],
    presentation:
      'Ancien boxeur amateur, je t’apprends les bases de la boxe et de la self-défense, sans contact imposé.',
    anneesExperience: 3,
    ville: 'Vénissieux',
    rayonKm: 15,
    lieux: ['En salle', 'En extérieur'],
    publics: ['Débutants', 'Enfants et ados'],
    proVerifie: true,
    formations: [
      { intitule: 'BPJEPS Activités pugilistiques', organisme: 'CREPS Rhône-Alpes', annee: 2023, verifiee: true },
    ],
    experiences: [{ poste: 'Éducateur boxe', structure: 'Boxing Club Vénissieux', debut: 2023, fin: null }],
    formules: [{ libelle: 'Séance individuelle', dureeMinutes: 60, nbSeances: 1, prix: 35 }],
    avis: [],
  },
];

// Disciplines proposées en raccourci sur l'accueil et dans Explorer
// (la liste complète viendra de la table "discipline").
export const DISCIPLINES_POPULAIRES = [
  'Musculation',
  'Yoga',
  'Pilates',
  'Course à pied',
  'Boxe anglaise',
  'Drainage lymphatique',
];
