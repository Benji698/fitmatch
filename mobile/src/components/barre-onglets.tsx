// Barre d'onglets FitMatch pour le SITE WEB.
// Sur iPhone et Android, l'app utilise la vraie barre système (NativeTabs, dans les fichiers
// _layout.tsx des onglets) : en « verre liquide » sur iOS 26. Le navigateur n'a pas cette barre,
// alors on l'imite ici :
// - une pilule brun foncé qui flotte au-dessus du bas de l'écran (style « Argile ») ;
// - une « loupe » derrière l'onglet actif, qui GLISSE vers l'onglet touché
//   en dépassant un peu puis en revenant (effet ressort), comme sur iPhone ;
// - la loupe de l'onglet actif est terre cuite, avec l'icône et le nom en crème dessus.
// Construite avec les composants "sans style" d'expo-router/ui :
// - Tabs : gère la navigation entre onglets,
// - TabSlot : l'emplacement où s'affiche l'écran de l'onglet choisi,
// - TabList + TabTrigger : la liste des boutons.
import { usePathname } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icone, type NomIcone } from '@/components/icone';
import { couleurs, polices } from '@/theme/theme';

export type Onglet = {
  name: string; // nom du fichier de l'onglet, ex. "accueil"
  href: string; // adresse, ex. "/accueil"
  libelle: string;
  icone: NomIcone;
  iconeActive?: NomIcone; // icône pleine quand l'onglet est actif (ex. cœur plein)
};

const HAUTEUR_BARRE = 64;
const MARGE_BAS = 12; // la pilule flotte à 12 px du bas, elle ne touche pas le bord

// Animation en CSS (le site web tourne dans un navigateur) : "transition" fait glisser
// la loupe d'une position à l'autre. La courbe cubic-bezier(0.34, 1.56, 0.64, 1) dépasse
// un peu la cible puis revient : c'est l'effet ressort.
// Ces propriétés n'existent pas dans les types de React Native, d'où la conversion de type.
const animationLoupe = {
  transitionProperty: 'left, transform',
  transitionDuration: '450ms',
  transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as unknown as ViewStyle;

const animationIcone = {
  transitionProperty: 'transform',
  transitionDuration: '300ms',
  transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as unknown as ViewStyle;

// ---------- Place à laisser au contenu ----------
// La barre est posée PAR-DESSUS le bas de l'écran : le bas des listes serait caché derrière.
// Ce "contexte" donne aux écrans des onglets la hauteur à laisser libre en bas.
// En dehors des onglets (écrans empilés), et sur iPhone/Android (la barre système gère
// elle-même cette place), la valeur par défaut est 0.
const EspaceBarreContext = createContext(0);

export function useEspaceBarreOnglets() {
  return useContext(EspaceBarreContext);
}

// ---------- La barre ----------

export function BarreOnglets({ onglets }: { onglets: Onglet[] }) {
  const insets = useSafeAreaInsets();
  const adresse = usePathname(); // adresse de la page affichée, ex. "/explorer"

  // Rang de l'onglet actif (0 = le premier) : sert à placer la loupe.
  const rangActif = Math.max(
    0,
    onglets.findIndex((onglet) => adresse === onglet.href || adresse.startsWith(`${onglet.href}/`)),
  );
  const largeurOnglet = 100 / onglets.length; // en pourcentage de la pilule

  // Place laissée en bas aux écrans : hauteur de la pilule + sa marge + la barre d'accueil de l'iPhone.
  const espace = HAUTEUR_BARRE + MARGE_BAS + insets.bottom + 8;

  return (
    <EspaceBarreContext value={espace}>
      {/* flex: 1 : l'écran de l'onglet occupe tout l'écran, la pilule flotte par-dessus. */}
      <Tabs style={styles.conteneur}>
        <TabSlot style={styles.conteneur} />
        <TabList style={[styles.barre, { bottom: MARGE_BAS + insets.bottom }]}>
          {/* La loupe : posée derrière les boutons, elle glisse vers l'onglet actif. */}
          <View
            pointerEvents="none"
            style={[
              styles.loupe,
              animationLoupe,
              { width: `${largeurOnglet}%`, left: `${rangActif * largeurOnglet}%` },
            ]}>
            <View style={styles.verreLoupe} />
          </View>
          {onglets.map((onglet) => (
            // asChild : TabTrigger passe ses propriétés (onPress, isFocused…) à notre bouton.
            <TabTrigger key={onglet.name} name={onglet.name} href={onglet.href as never} asChild>
              <BoutonOnglet libelle={onglet.libelle} icone={onglet.icone} iconeActive={onglet.iconeActive} />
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
type PropsBouton = Omit<TabTriggerSlotProps, 'ref'> & {
  libelle: string;
  icone: NomIcone;
  iconeActive?: NomIcone;
};

function BoutonOnglet({ libelle, icone, iconeActive, isFocused, ...reste }: PropsBouton) {
  // L'onglet actif est posé sur la loupe terre cuite : icône et nom en crème.
  // Les autres sont beige clair, lisibles sur la pilule foncée.
  const couleur = isFocused ? couleurs.surAccent : couleurs.ongletInactif;
  return (
    <Pressable
      {...reste}
      style={styles.bouton}
      accessibilityRole="tab"
      accessibilityLabel={libelle}
      accessibilityState={{ selected: isFocused }}>
      {/* L'icône active grossit un peu, comme sous une loupe. */}
      <View style={[animationIcone, { transform: [{ scale: isFocused ? 1.15 : 1 }] }]}>
        <Icone nom={isFocused && iconeActive ? iconeActive : icone} taille={22} couleur={couleur} />
      </View>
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
    // Pilule flottante, centrée, par-dessus le contenu.
    position: 'absolute',
    left: 16,
    right: 16,
    maxWidth: 520,
    marginHorizontal: 'auto', // centre la pilule sur les grands écrans
    height: HAUTEUR_BARRE,
    flexDirection: 'row',
    borderRadius: HAUTEUR_BARRE / 2,
    backgroundColor: couleurs.barreOnglets, // pilule brun foncé, opaque
    boxShadow: '0 10px 30px rgba(46, 36, 32, 0.25)',
  },
  loupe: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    padding: 4,
  },
  verreLoupe: {
    // La loupe : une pilule terre cuite sous l'onglet actif.
    flex: 1,
    borderRadius: HAUTEUR_BARRE / 2,
    backgroundColor: couleurs.accent,
    boxShadow: '0 4px 12px rgba(180, 83, 58, 0.35)',
  },
  bouton: {
    flex: 1, // les onglets ont tous la même largeur
    height: HAUTEUR_BARRE,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  libelle: {
    fontFamily: polices.semiGras,
    fontSize: 11,
  },
  libelleActif: {
    fontFamily: polices.extraGras,
  },
});
