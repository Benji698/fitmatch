// Champ de saisie avec son libellé au-dessus et un message d'erreur éventuel en dessous.
// Avec multiline, il devient une zone de texte sur plusieurs lignes.
// Avec maxLength, un compteur "120 / 1000" s'affiche sous le champ.
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Texte } from '@/components/texte';
import { arrondis, couleurs, espaces, polices, relief, tailles } from '@/theme/theme';

type Props = TextInputProps & {
  libelle: string;
  erreur?: string | null;
};

export function ChampTexte({ libelle, erreur, style, ...reste }: Props) {
  // Nombre de caractères tapés, pour le compteur.
  const longueur = reste.value?.length ?? 0;

  return (
    <View style={styles.bloc}>
      <Texte variante="petit">{libelle}</Texte>
      <TextInput
        // Le libellé est lu par les lecteurs d'écran quand on arrive sur le champ.
        accessibilityLabel={libelle}
        placeholderTextColor={couleurs.texteDiscret}
        // Couleur du curseur et de la sélection de texte.
        selectionColor={couleurs.accentTexte}
        style={[
          styles.champ,
          reste.multiline ? styles.champMultiligne : null,
          erreur ? styles.champErreur : null,
          style,
        ]}
        {...reste}
      />
      {/* On utilise un ternaire plutôt que "erreur && ..." : avec && une chaîne vide
          serait affichée hors d'un <Text>, ce qui fait planter React Native. */}
      {erreur ? (
        <Texte variante="petit" style={styles.erreur}>
          {erreur}
        </Texte>
      ) : null}
      {reste.maxLength ? (
        <Texte variante="legende" style={styles.compteur}>
          {`${longueur} / ${reste.maxLength}`}
        </Texte>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    gap: espaces.s - 2,
  },
  champ: {
    height: 52,
    paddingHorizontal: espaces.l,
    borderRadius: arrondis.champ,
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
    color: couleurs.texte,
    fontFamily: polices.normal,
    // 16 minimum : en dessous, le navigateur web zoome automatiquement sur le champ.
    fontSize: tailles.corps,
  },
  champMultiligne: {
    height: undefined, // la hauteur n'est plus fixe : elle suit le texte
    minHeight: 120,
    paddingTop: 14,
    paddingBottom: 14,
    textAlignVertical: 'top', // sur Android, le texte commence en haut de la zone
  },
  compteur: {
    alignSelf: 'flex-end',
  },
  champErreur: {
    borderWidth: 1.5,
    borderColor: couleurs.erreur,
  },
  erreur: {
    color: couleurs.erreur,
  },
});
