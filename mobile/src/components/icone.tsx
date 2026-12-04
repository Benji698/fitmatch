// Icônes de l'app. On utilise les icônes système de chaque plateforme :
// - SF Symbols sur iPhone (les icônes d'Apple),
// - Material Symbols sur Android et sur le web (les icônes de Google).
// Ce fichier fait la correspondance entre un nom simple ("recherche")
// et le vrai nom de l'icône sur chaque plateforme.
import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { couleurs } from '@/theme/theme';

// Table de correspondance : nom FitMatch -> nom iOS + nom Android/web.
// "as const" fige les valeurs pour que TypeScript connaisse les noms exacts.
const ICONES = {
  accueil: { ios: 'house', android: 'home' },
  recherche: { ios: 'magnifyingglass', android: 'search' },
  favori: { ios: 'heart', android: 'favorite' },
  // Cœur plein d'un coach déjà en favori (sur Android et le web, le symbole reste au trait :
  // c'est la pastille verte autour qui montre qu'il est actif).
  favoriPlein: { ios: 'heart.fill', android: 'favorite' },
  demandes: { ios: 'bubble.left', android: 'chat_bubble' },
  profil: { ios: 'person', android: 'person' },
  filtres: { ios: 'slider.horizontal.3', android: 'tune' },
  cloche: { ios: 'bell', android: 'notifications' },
  retour: { ios: 'chevron.left', android: 'arrow_back' },
  suivant: { ios: 'chevron.right', android: 'chevron_right' },
  fermer: { ios: 'xmark', android: 'close' },
  verifie: { ios: 'checkmark.seal', android: 'verified' },
  statistiques: { ios: 'chart.bar', android: 'bar_chart' },
  vitrine: { ios: 'storefront', android: 'storefront' },
  reglages: { ios: 'gearshape', android: 'settings' },
  position: { ios: 'mappin.and.ellipse', android: 'location_on' },
  etoile: { ios: 'star.fill', android: 'star' },
  partager: { ios: 'square.and.arrow.up', android: 'share' },
  valider: { ios: 'checkmark', android: 'check' },
  telephone: { ios: 'phone', android: 'call' },
  email: { ios: 'envelope', android: 'mail' },
  copier: { ios: 'doc.on.doc', android: 'content_copy' },
} as const;

export type NomIcone = keyof typeof ICONES;

type Props = {
  nom: NomIcone;
  taille?: number;
  couleur?: ColorValue;
};

export function Icone({ nom, taille = 22, couleur = couleurs.texte }: Props) {
  const icone = ICONES[nom];
  return (
    <SymbolView
      // Le web utilise les mêmes noms Material que Android.
      name={{ ios: icone.ios, android: icone.android, web: icone.android }}
      size={taille}
      tintColor={couleur}
    />
  );
}
