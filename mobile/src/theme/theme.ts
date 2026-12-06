// Thème visuel de FitMatch : toutes les couleurs, polices, tailles et arrondis de l'app.
// On centralise ces valeurs ici pour pouvoir changer le style de toute l'app
// en modifiant un seul fichier (au lieu de chercher "#FF8A1F" partout).

// --- Couleurs ---------------------------------------------------------------
// Direction artistique « Club de sport » : fond blanc cassé, bleu marine pour le texte et les
// éléments forts (comme un maillot de club), rouge brique pour l'action principale.
// Style plat : pas de dégradé ni de verre, juste des aplats et des bordures fines.
export const couleurs = {
  fond: '#F7F5F2', // fond principal, blanc cassé
  fondPanneau: '#FFFFFF', // fond des panneaux qui montent du bas (filtres…)
  fondPied: 'rgba(247, 245, 242, 0.97)', // pied de page fixe : blanc cassé presque opaque
  texte: '#14213D', // texte principal, bleu marine
  texteSecondaire: '#55596A', // texte d'appoint (sous-titres, descriptions)
  texteDiscret: '#6E7282', // texte de moindre importance (dates, légendes)
  accent: '#C8412B', // rouge brique FitMatch : bouton principal, onglet actif, icônes actives
  accentTexte: '#A8341F', // rouge un peu plus foncé pour du texte (liens, badges) : plus lisible
  surAccent: '#FFFFFF', // texte ou icône posé sur le rouge brique : blanc
  accentDoux: 'rgba(200, 65, 43, 0.09)', // fond rouge très léger (réponse choisie, badge)
  texteSurAccentDoux: '#14213D', // texte posé sur ce fond léger
  selection: '#14213D', // puce sélectionnée : marine plein
  surSelection: '#FFFFFF', // texte d'une puce sélectionnée
  avatar: '#14213D', // carré marine des initiales (en attendant les photos)
  texteSurAvatar: '#FFFFFF', // initiales blanches
  verre: '#FFFFFF', // surface des cartes et champs (blanc) — nom gardé pour ne pas tout renommer
  verreLeger: '#FFFFFF', // surface des boutons secondaires et lignes d'info
  verreFort: '#FFFFFF', // surface plus marquée (onglet actif d'un sélecteur)
  bordure: '#DCD8D0', // liseré gris chaud des cartes, puces et séparateurs
  bordureForte: '#C4BFB4', // bordure plus visible (boutons secondaires, étoiles éteintes)
  ombre: 'rgba(20, 33, 61, 0.06)', // ombre très légère, rarement utilisée
  succes: '#1F6B45', // texte vert des badges "Vérifié", "Acceptée"
  succesFond: 'rgba(31, 107, 69, 0.10)',
  erreur: '#B3261E', // messages d'erreur
} as const;

// Bouton principal : aplat rouge brique, texte blanc. Plat, sans reflet ni ombre.
// Utilisé par tous les boutons principaux de l'app.
export const boutonPlein = {
  backgroundColor: couleurs.accent,
} as const;

// Texte posé sur le bouton rouge brique.
export const texteSurBouton = {
  color: couleurs.surAccent,
} as const;

// --- Polices -----------------------------------------------------------------
// Les noms correspondent aux polices chargées dans app/_layout.tsx.
// Work Sans pour le texte courant : simple et très lisible.
export const polices = {
  normal: 'WorkSans_400Regular',
  moyen: 'WorkSans_500Medium',
  semiGras: 'WorkSans_600SemiBold',
  gras: 'WorkSans_700Bold',
  extraGras: 'WorkSans_800ExtraBold',
  // Oswald pour les titres, les noms des coachs et les initiales : police haute et
  // serrée, comme les lettres d'un maillot ou d'une affiche de club.
  titre: 'Oswald_600SemiBold',
  titreMoyen: 'Oswald_500Medium',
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
  champ: 8, // angles peu arrondis : plus net, plus « club » que des bulles
  carte: 10,
  bouton: 6, // boutons, puces, badges : angles nets, comme une étiquette de club
} as const;

// Hauteur minimale d'une zone tactile (recommandation d'accessibilité : 44 points).
export const zoneTactile = 44;
