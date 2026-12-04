// Barre de progression en segments, utilisée dans l'inscription coach (étape 1 sur 4…).
import { StyleSheet, View } from 'react-native';

import { Texte } from '@/components/texte';
import { couleurs, espaces } from '@/theme/theme';

type Props = {
  etape: number; // étape actuelle, en commençant à 1
  total: number; // nombre total d'étapes
};

export function BarreProgression({ etape, total }: Props) {
  // Array.from crée un tableau [0, 1, 2, …] d'une case par étape, pour dessiner un segment par étape.
  const segments = Array.from({ length: total }, (_, index) => index);

  return (
    <View
      style={styles.ligne}
      // On décrit la barre aux lecteurs d'écran, qui ne voient pas les couleurs.
      accessible
      accessibilityLabel={`Étape ${etape} sur ${total}`}>
      <View style={styles.segments}>
        {segments.map((index) => (
          <View
            key={index}
            // Les segments déjà atteints sont orange, les autres gris.
            style={[styles.segment, index < etape ? styles.fait : styles.aFaire]}
          />
        ))}
      </View>
      <Texte variante="petit">
        {etape} sur {total}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
  },
  segments: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  fait: {
    backgroundColor: couleurs.accent,
  },
  aFaire: {
    backgroundColor: couleurs.bordure,
  },
});
