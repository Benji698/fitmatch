// Écran de bienvenue : affiché une seule fois, à la première ouverture (navigation.md §4.1).
// Un choix principal (trouver un coach) et deux liens secondaires.
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { Texte } from '@/components/texte';
import { marquerBienvenueVue } from '@/lib/premiere-ouverture';
import { couleurs, espaces, polices } from '@/theme/theme';

export default function Bienvenue() {
  // Chaque bouton retient d'abord que la bienvenue a été vue, puis change d'écran.
  // "replace" remplace l'écran au lieu d'empiler : le bouton retour ne ramène pas ici.
  const trouverUnCoach = () => {
    marquerBienvenueVue();
    router.replace('/accueil');
  };

  const devenirCoach = () => {
    marquerBienvenueVue();
    router.replace({ pathname: '/inscription', params: { role: 'coach' } });
  };

  const seConnecter = () => {
    marquerBienvenueVue();
    router.replace('/connexion');
  };

  return (
    <Ecran
      piedDePage={
        <>
          <Bouton titre="Trouver mon coach" onPress={trouverUnCoach} />
          <Bouton titre="Tu es coach ? Crée ta vitrine" onPress={devenirCoach} style="secondaire" />
          <Bouton titre="J’ai déjà un compte" onPress={seConnecter} style="discret" />
        </>
      }>
      <View style={styles.haut}>
        {/* Logo texte : "Fit" en blanc, "Match" en orange. Un Text dans un Text = même ligne. */}
        <Texte variante="grandTitre" style={styles.logo}>
          Fit<Texte variante="grandTitre" style={styles.logoAccent}>Match</Texte>
        </Texte>
        <Texte variante="titre">Le bon coach, près de chez toi.</Texte>
        <Texte variante="secondaire">
          Musculation, yoga, pilates, drainage… Compare les parcours, lis les avis et contacte le coach qui te
          correspond.
        </Texte>
      </View>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  haut: {
    gap: espaces.l,
    paddingTop: espaces.xxl * 3, // pousse le texte vers le milieu de l'écran
  },
  logo: {
    fontFamily: polices.extraGras,
    fontSize: 44,
  },
  logoAccent: {
    fontFamily: polices.extraGras,
    fontSize: 44,
    color: couleurs.accentTexte,
  },
});
