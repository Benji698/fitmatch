// Thème visuel de FitMatch : toutes les couleurs, polices, tailles et arrondis de l'app.
// On centralise ces valeurs ici pour pouvoir changer le style de toute l'app
// en modifiant un seul fichier (au lieu de chercher "#FF8A1F" partout).

// --- Couleurs ---------------------------------------------------------------
// Direction artistique « crème et vert sapin » : fond crème grisé, cartes ivoire au liseré beige,
// texte presque noir, avatars noirs, et un vert sapin pour l'action principale et l'onglet actif.
// Style plat : pas de dégradé ni de verre, juste des aplats et des bordures fines.
export const couleurs = {
  fond: '#F4F2EE', // fond principal, crème légèrement grisé
  fondPanneau: '#FAF8F4', // fond des panneaux qui montent du bas (filtres…)
  fondPied: 'rgba(244, 242, 238, 0.97)', // pied de page fixe : crème presque opaque
  texte: '#1C1B19', // texte principal, presque noir
  texteSecondaire: '#6F6B63', // texte d'appoint (sous-titres, descriptions)
  texteDiscret: '#86817A', // texte de moindre importance (dates, légendes)
  accent: '#1F3D32', // vert sapin FitMatch : bouton principal, onglet actif, icônes actives
  accentTexte: '#1F3D32', // même vert pour du texte (liens, badges)
  surAccent: '#F4F2EE', // texte ou icône posé sur le vert sapin : crème
  accentDoux: 'rgba(31, 61, 50, 0.08)', // fond vert très léger (réponse choisie, badge)
  texteSurAccentDoux: '#1C1B19', // texte posé sur ce fond léger
  selection: '#1C1B19', // puce sélectionnée : noir plein
  surSelection: '#FAF8F4', // texte d'une puce sélectionnée
  avatar: '#1C1B19', // carré noir des initiales (en attendant les photos)
  texteSurAvatar: '#FAF8F4', // initiales ivoire
  verre: '#FAF8F4', // surface des cartes et champs (ivoire) — nom gardé pour ne pas tout renommer
  verreLeger: '#FAF8F4', // surface des boutons secondaires et lignes d'info
  verreFort: '#FFFFFF', // surface plus marquée (onglet actif d'un sélecteur)
  bordure: '#E2DDD3', // liseré beige des cartes, puces et séparateurs
  bordureForte: '#D3CCBF', // bordure plus visible (boutons secondaires, étoiles éteintes)
  ombre: 'rgba(28, 27, 25, 0.06)', // ombre très légère, rarement utilisée
  succes: '#1F6B45', // texte vert des badges "Vérifié", "Acceptée"
  succesFond: 'rgba(31, 107, 69, 0.10)',
  erreur: '#A63A2B', // messages d'erreur
} as const;

// Bouton principal : aplat vert sapin, texte crème. Plat, sans reflet ni ombre.
// Utilisé par tous les boutons principaux de l'app.
export const boutonPlein = {
  backgroundColor: couleurs.accent,
} as const;

// Texte posé sur le bouton vert sapin.
export const texteSurBouton = {
  color: couleurs.surAccent,
} as const;

// --- Polices -----------------------------------------------------------------
// Les noms correspondent aux polices chargées dans app/_layout.tsx.
export const polices = {
  normal: 'Urbanist_400Regular',
  moyen: 'Urbanist_500Medium',
  semiGras: 'Urbanist_600SemiBold',
  gras: 'Urbanist_700Bold',
  extraGras: 'Urbanist_800ExtraBold',
  // Serif (à empattements) pour les titres, les noms des coachs et les initiales.
  titre: 'Newsreader_600SemiBold',
  titreMoyen: 'Newsreader_500Medium',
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
  champ: 16,
  carte: 22,
  pilule: 999, // très grande valeur = bords complètement ronds
} as const;

// Hauteur minimale d'une zone tactile (recommandation d'accessibilité : 44 points).
export const zoneTactile = 44;
