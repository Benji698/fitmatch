// "Puce" (chip en anglais) : petite étiquette cliquable qui peut être sélectionnée.
// Utilisée pour choisir des disciplines, des filtres, des publics…
import { Pressable, StyleSheet, Text } from 'react-native';

import { arrondis, couleurs, polices, reliefLeger, tailles } from '@/theme/theme';

type Props = {
  libelle: string;
  selectionnee?: boolean;
  onPress?: () => void;
};

export function Puce({ libelle, selectionnee = false, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      // "checkbox" indique aux lecteurs d'écran que la puce se coche et se décoche.
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selectionnee }}
      // hitSlop agrandit la zone tactile sans changer l'apparence (puce de 38 px -> 44 px touchables).
      hitSlop={3}
      style={[styles.puce, selectionnee ? styles.active : styles.inactive]}>
      <Text style={[styles.texte, selectionnee ? styles.texteActif : styles.texteInactif]}>{libelle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  puce: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: arrondis.puce,
    justifyContent: 'center',
  },
  // Puce sélectionnée : presque noire, posée à plat.
  active: {
    backgroundColor: couleurs.selection,
  },
  // Puce non sélectionnée : petite surface en relief.
  inactive: {
    backgroundColor: couleurs.verre,
    ...reliefLeger,
  },
  texte: {
    fontSize: tailles.petit,
  },
  texteActif: {
    fontFamily: polices.moyen,
    color: couleurs.surSelection,
  },
  texteInactif: {
    fontFamily: polices.moyen,
    color: couleurs.texte,
  },
});
