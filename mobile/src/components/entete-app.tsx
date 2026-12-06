// En-tête commun des onglets : le nom « FitMatch » en petit, centré, sans trait en dessous.
// Un appui sur le nom ramène à l'Accueil.
// Un élément optionnel peut se placer à droite (ex. la cloche des notifications sur l'Accueil).
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, polices, zoneTactile } from '@/theme/theme';

export function EnteteApp({ droite }: { droite?: ReactNode }) {
  return (
    <View style={styles.entete}>
      {/* Case vide à gauche, de la même largeur que celle de droite : le nom reste bien au centre. */}
      <View style={styles.cote} />
      <Pressable
        onPress={() => router.navigate('/accueil')}
        style={({ pressed }) => [styles.nom, pressed ? styles.appuye : null]}
        accessibilityRole="link"
        accessibilityLabel="FitMatch, retour à l’accueil"
        hitSlop={8}>
        <Text style={styles.marque}>FitMatch</Text>
      </Pressable>
      <View style={[styles.cote, styles.droite]}>{droite}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: zoneTactile,
  },
  cote: {
    width: zoneTactile, // même largeur des deux côtés
  },
  droite: {
    alignItems: 'flex-end',
  },
  nom: {
    flex: 1,
    alignItems: 'center',
  },
  appuye: {
    opacity: 0.6,
  },
  marque: {
    fontFamily: polices.serifItalique, // logo en italique à empattements, style « Argile »
    fontSize: 24,
    color: couleurs.texte,
  },
});
