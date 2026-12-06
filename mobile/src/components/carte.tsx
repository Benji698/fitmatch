// Carte "verre" : un bloc légèrement transparent avec une bordure fine,
// qui regroupe des informations (un coach, une demande, un récapitulatif…).
import { StyleSheet, View, type ViewProps } from 'react-native';

import { arrondis, couleurs, espaces, relief } from '@/theme/theme';

export function Carte({ style, ...reste }: ViewProps) {
  return <View style={[styles.carte, style]} {...reste} />;
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
    borderRadius: arrondis.carte,
    padding: espaces.l,
    gap: espaces.m,
    // borderCurve "continuous" donne des coins arrondis plus doux, façon iOS.
    borderCurve: 'continuous',
  },
});
