// Bouton en forme de pilule.
// Trois styles :
// - "principal" : aplat vert sapin, pour l'action la plus importante de l'écran (une seule par écran)
// - "secondaire" : fond ivoire et liseré beige, pour une action alternative
// - "discret" : simple texte, pour un lien peu important
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { arrondis, boutonPlein, couleurs, polices, tailles, texteSurBouton } from '@/theme/theme';

type Props = {
  titre: string;
  onPress?: () => void;
  style?: 'principal' | 'secondaire' | 'discret';
  chargement?: boolean; // affiche une roue de chargement pendant une action réseau
};

export function Bouton({ titre, onPress, style = 'principal', chargement = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      // Pendant le chargement, on ignore les appuis pour éviter un double envoi.
      disabled={chargement}
      accessibilityRole="button"
      accessibilityState={{ busy: chargement }}
      // Pressable donne "pressed" : on atténue légèrement le bouton quand on appuie.
      style={({ pressed }) => [styles.base, styles[style], pressed ? styles.appuye : null]}>
      {chargement ? (
        <ActivityIndicator color={style === 'principal' ? texteSurBouton.color : couleurs.texte} />
      ) : (
        <Text style={[styles.texte, style === 'principal' ? styles.textePrincipal : styles.texteAutre]}>
          {titre}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: arrondis.pilule,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  principal: {
    ...boutonPlein,
  },
  secondaire: {
    borderWidth: 1,
    borderColor: couleurs.bordure,
    backgroundColor: couleurs.verre,
  },
  discret: {
    minHeight: 44,
  },
  appuye: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }], // le bouton "s'enfonce" un peu sous le doigt
  },
  texte: {
    fontSize: tailles.corps,
  },
  textePrincipal: {
    fontFamily: polices.moyen,
    ...texteSurBouton, // texte crème sur le vert
  },
  texteAutre: {
    fontFamily: polices.moyen,
    color: couleurs.texte,
  },
});
