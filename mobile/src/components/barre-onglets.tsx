// Barre d'onglets FitMatch : une barre plate collée en bas de l'écran, fond blanc cassé,
// séparée du contenu par un trait fin. L'onglet actif passe en rouge brique.
// Utilisée sur iPhone, Android et web (on n'utilise pas la barre système NativeTabs,
// qui ne permet pas ce style).
// Construite avec les composants "sans style" d'expo-router/ui :
// - Tabs : gère la navigation entre onglets,
// - TabSlot : l'emplacement où s'affiche l'écran de l'onglet choisi,
// - TabList + TabTrigger : la liste des boutons.
import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icone, type NomIcone } from '@/components/icone';
import { couleurs, polices } from '@/theme/theme';

export type Onglet = {
  name: string; // nom du fichier de l'onglet, ex. "accueil"
  href: string; // adresse, ex. "/accueil"
  libelle: string;
  icone: NomIcone;
};

const HAUTEUR_BARRE = 60;

// ---------- Place à laisser au contenu ----------
// La barre est posée PAR-DESSUS le bas de l'écran : le bas des listes serait caché derrière.
// Ce "contexte" donne aux écrans des onglets la hauteur à laisser libre en bas.
// En dehors des onglets (écrans empilés), la valeur par défaut est 0.
const EspaceBarreContext = createContext(0);

export function useEspaceBarreOnglets() {
  return useContext(EspaceBarreContext);
}

// ---------- La barre ----------

export function BarreOnglets({ onglets }: { onglets: Onglet[] }) {
  const insets = useSafeAreaInsets();
  // La barre descend jusqu'en bas de l'écran ; on ajoute la zone de la barre d'accueil de l'iPhone.
  const espace = HAUTEUR_BARRE + insets.bottom;

  return (
    <EspaceBarreContext value={espace}>
      {/* flex: 1 : l'écran de l'onglet occupe tout l'écran, la barre se pose en bas. */}
      <Tabs style={styles.conteneur}>
        <TabSlot style={styles.conteneur} />
        <TabList style={[styles.barre, { height: espace, paddingBottom: insets.bottom }]}>
          {onglets.map((onglet) => (
            // asChild : TabTrigger passe ses propriétés (onPress, isFocused…) à notre bouton.
            <TabTrigger key={onglet.name} name={onglet.name} href={onglet.href as never} asChild>
              <BoutonOnglet libelle={onglet.libelle} icone={onglet.icone} />
            </TabTrigger>
          ))}
        </TabList>
      </Tabs>
    </EspaceBarreContext>
  );
}

// ---------- Un bouton d'onglet ----------

// On retire "ref" du type (son type dans la bibliothèque ne correspond pas à Pressable) ;
// à l'exécution, la ref reste bien transmise au Pressable par "...reste".
type PropsBouton = Omit<TabTriggerSlotProps, 'ref'> & { libelle: string; icone: NomIcone };

function BoutonOnglet({ libelle, icone, isFocused, ...reste }: PropsBouton) {
  // L'onglet actif passe en rouge brique, les autres restent gris.
  const couleur = isFocused ? couleurs.accent : couleurs.texteDiscret;
  return (
    <Pressable
      {...reste}
      style={styles.bouton}
      accessibilityRole="tab"
      accessibilityLabel={libelle}
      accessibilityState={{ selected: isFocused }}>
      <Icone nom={icone} taille={22} couleur={couleur} />
      <Text style={[styles.libelle, { color: couleur }, isFocused ? styles.libelleActif : null]} numberOfLines={1}>
        {libelle}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    flex: 1,
  },
  barre: {
    // Collée en bas, sur toute la largeur, par-dessus le contenu.
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: couleurs.fond,
    borderTopWidth: 1,
    borderTopColor: couleurs.bordure, // trait fin qui sépare la barre du contenu
  },
  bouton: {
    flex: 1, // les 5 onglets ont la même largeur
    height: HAUTEUR_BARRE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  libelle: {
    fontFamily: polices.moyen,
    fontSize: 11,
  },
  libelleActif: {
    fontFamily: polices.semiGras,
  },
});
