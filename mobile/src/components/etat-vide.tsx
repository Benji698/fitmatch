// Message affiché quand une liste est vide, ou quand un écran demande d'être connecté.
// Règle de navigation.md (§4.5) : expliquer ce que la liste contiendra
// et proposer un bouton qui y mène.
import { StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Texte } from '@/components/texte';
import { espaces } from '@/theme/theme';

type Props = {
  titre: string;
  message: string;
  action?: { titre: string; onPress: () => void };
};

export function EtatVide({ titre, message, action }: Props) {
  return (
    <View style={styles.bloc}>
      <Texte variante="sousTitre" style={styles.centre}>
        {titre}
      </Texte>
      <Texte variante="secondaire" style={styles.centre}>
        {message}
      </Texte>
      {action ? <Bouton titre={action.titre} onPress={action.onPress} style="secondaire" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    alignItems: 'stretch',
    gap: espaces.m,
    paddingVertical: espaces.xxl * 1.5,
  },
  centre: {
    textAlign: 'center',
  },
});
