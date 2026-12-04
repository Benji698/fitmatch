// Conteneur de base de chaque écran : fond sombre avec le halo brun en haut,
// et contenu qui défile si l'écran est plus long que le téléphone.
import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEspaceBarreOnglets } from '@/components/barre-onglets';
import { couleurs, espaces } from '@/theme/theme';

type Props = {
  children: ReactNode;
  // Contenu fixé en bas de l'écran (ex. le bouton "Continuer"), qui ne défile pas.
  piedDePage?: ReactNode;
  // true si l'écran a une barre de titre native (avec bouton retour) au-dessus :
  // dans ce cas, pas besoin de laisser de place pour l'encoche.
  enTete?: boolean;
};

export function Ecran({ children, piedDePage, enTete = false }: Props) {
  // "insets" = marges à respecter pour ne pas passer sous l'encoche ou la barre du bas.
  const insets = useSafeAreaInsets();
  // Dans un onglet, la barre flottante couvre le bas de l'écran : on laisse cette place en plus.
  const espaceBarre = useEspaceBarreOnglets();

  // Marge du haut :
  // - sur iPhone, contentInsetAdjustmentBehavior="automatic" (plus bas) gère déjà l'encoche ;
  // - sur Android, on ajoute nous-mêmes la hauteur de l'encoche, sauf s'il y a une barre de titre.
  const margeHaut = Platform.OS === 'ios' || enTete ? espaces.l : insets.top + espaces.l;

  return (
    <View style={styles.fond}>
      <ScrollView
        // Sur iOS, laisse le système gérer les marges de sécurité (encoche, barre d'onglets).
        contentInsetAdjustmentBehavior="automatic"
        // Sur iOS, remonte le contenu quand le clavier s'ouvre, pour ne pas cacher le champ.
        automaticallyAdjustKeyboardInsets
        // Permet de fermer le clavier en faisant défiler.
        keyboardDismissMode="interactive"
        contentContainerStyle={[styles.contenu, { paddingTop: margeHaut, paddingBottom: espaces.xxl + espaceBarre }]}>
        {children}
      </ScrollView>
      {piedDePage ? (
        <View style={[styles.pied, { paddingBottom: insets.bottom + espaces.l }]}>{piedDePage}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  contenu: {
    paddingHorizontal: espaces.xl,
    paddingBottom: espaces.xxl,
    gap: espaces.l,
  },
  pied: {
    paddingHorizontal: espaces.xl,
    paddingTop: espaces.m,
    gap: espaces.s,
    backgroundColor: couleurs.fondPied,
    borderTopWidth: 1,
    borderTopColor: couleurs.bordure,
  },
});
