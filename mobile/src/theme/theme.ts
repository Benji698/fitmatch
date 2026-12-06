// Thème visuel de FitMatch : toutes les couleurs, polices, tailles et arrondis de l'app.
// On centralise ces valeurs ici pour pouvoir changer le style de toute l'app
// en modifiant un seul fichier (au lieu de chercher "#FF8A1F" partout).

// --- Couleurs ---------------------------------------------------------------
// Direction artistique « Argile » : une ambiance bien-être, chaude et calme.
// Fond beige terre, cartes crème, terre cuite pour ce qui compte (bouton principal,
// onglet actif) et vert sauge pour les avatars et ce qui est « vérifié ».
// Chaque couleur de texte a été choisie pour rester lisible sur son fond (contraste 4,5:1).
export const couleurs = {
  fond: '#EDE3D6', // fond principal, beige terre
  fondPanneau: '#F7F0E7', // fond des panneaux qui montent du bas (filtres…)
  fondPied: 'rgba(237, 227, 214, 0.97)', // pied de page fixe : même beige, presque opaque
  texte: '#2E2420', // texte principal, brun très foncé (plus doux que le noir)
  texteSecondaire: '#6A5A50', // texte d'appoint (sous-titres, descriptions)
  texteDiscret: '#6A5A50', // texte de moindre importance (dates, légendes)
  accent: '#B4533A', // terre cuite FitMatch : fond des boutons principaux, onglet actif
  accentTexte: '#9A4430', // terre cuite plus foncée pour le texte, les icônes et les contours
  surAccent: '#FFF7F0', // texte ou icône posé sur la terre cuite : crème
  accentDoux: '#F1DFC8', // fond terre cuite très pâle (badge, réponse choisie)
  texteSurAccentDoux: '#2E2420', // texte posé sur ce fond pâle
  selection: '#2E2420', // puce sélectionnée : brun très foncé
  surSelection: '#FFF7F0', // texte d'une puce sélectionnée
  avatar: '#66775A', // carré vert sauge des initiales (en attendant les photos)
  texteSurAvatar: '#FFF7F0', // initiales crème sur le sauge
  verre: '#F7F0E7', // surface des cartes et champs, crème — nom gardé pour ne pas tout renommer
  verreLeger: '#F7F0E7', // surface des boutons secondaires et lignes d'info
  verreFort: '#FFFAF4', // surface plus marquée (onglet actif d'un sélecteur)
  bordure: '#DCCFBF', // traits de séparation fins
  bordureForte: '#C9B7A3', // trait plus visible (étoiles éteintes)
  ombre: 'rgba(46, 36, 32, 0.10)', // couleur des ombres
  succes: '#4A5C3E', // texte vert sauge foncé des badges "Vérifié", "Acceptée"
  succesFond: '#DCE3D3',
  erreur: '#B3261E', // messages d'erreur
  barreOnglets: '#2E2420', // pilule foncée de la barre d'onglets (site web)
  ongletInactif: '#C9B8A8', // icônes et noms des onglets non choisis, sur la pilule foncée
} as const;

// --- Ombres ------------------------------------------------------------------
// Le style Argile est plutôt « plat » : des ombres très légères, juste pour détacher
// les cartes du fond. boxShadow fonctionne sur iPhone, Android et le web.
export const relief = {
  boxShadow: '0 2px 10px rgba(46, 36, 32, 0.06)',
} as const;

// Ombre encore plus légère, pour les petits éléments (puces, petits boutons ronds).
export const reliefLeger = {
  boxShadow: '0 1px 4px rgba(46, 36, 32, 0.05)',
} as const;

// Creux : un cercle ou une case vide, dessiné par un fin contour intérieur.
// "inset" dessine l'ombre à l'intérieur au lieu de l'extérieur.
export const creux = {
  boxShadow: 'inset 0 0 0 1.5px rgba(46, 36, 32, 0.25)',
} as const;

// Bouton principal : aplat terre cuite, avec une ombre chaude qui le fait « flotter ».
// Utilisé par tous les boutons principaux de l'app.
export const boutonPlein = {
  backgroundColor: couleurs.accent,
  boxShadow: '0 6px 16px rgba(180, 83, 58, 0.25)',
} as const;

// Texte posé sur le bouton terre cuite.
export const texteSurBouton = {
  color: couleurs.surAccent,
} as const;

// --- Polices -----------------------------------------------------------------
// Les noms correspondent aux polices chargées dans app/_layout.tsx.
// Style « Argile » : Plus Jakarta Sans pour le texte courant (lisible en petit),
// Instrument Serif (police à empattements, élégante) pour les grands titres et le logo.
export const polices = {
  normal: 'PlusJakartaSans_400Regular',
  moyen: 'PlusJakartaSans_500Medium',
  semiGras: 'PlusJakartaSans_600SemiBold',
  gras: 'PlusJakartaSans_700Bold',
  extraGras: 'PlusJakartaSans_800ExtraBold',
  // Noms des coachs, initiales et prix : Plus Jakarta Sans en très gras.
  titre: 'PlusJakartaSans_800ExtraBold',
  titreMoyen: 'PlusJakartaSans_700Bold',
  // Grands titres des écrans et logo : Instrument Serif (elle n'existe qu'en poids normal).
  serif: 'InstrumentSerif_400Regular',
  serifItalique: 'InstrumentSerif_400Regular_Italic',
} as const;

// Tailles de texte. On en garde peu pour que l'app reste cohérente.
export const tailles = {
  legende: 12,
  petit: 14,
  corps: 16,
  sousTitre: 18,
  titre: 26,
  grandTitre: 34,
} as const;

// --- Espacements et arrondis -------------------------------------------------
// Une échelle fixe : on n'écrit jamais "padding: 13" au hasard.
export const espaces = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 32,
} as const;

export const arrondis = {
  champ: 18, // gros arrondis : un style doux
  carte: 22,
  bouton: 999, // boutons principaux et secondaires en pilule (999 = arrondi maximal)
  puce: 999, // puces et badges en pilule aussi
} as const;

// Hauteur minimale d'une zone tactile (recommandation d'accessibilité : 44 points).
export const zoneTactile = 44;
