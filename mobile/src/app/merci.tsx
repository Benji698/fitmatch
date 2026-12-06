// Page de remerciement : Stripe y renvoie le coach après un paiement réussi
// (TP hackathon, jour 3 chapitres 18 et 20). Adresse : /merci?session_id=cs_test_…
// Stripe remplace {CHECKOUT_SESSION_ID} par l'identifiant du paiement dans l'adresse.
//
// ⚠️ Version 1 : cette page s'affiche pour quiconque connaît son adresse. Pour être sûr
// qu'un coach a vraiment payé, il faudra un webhook Stripe côté serveur (version 2).
import { router, useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Texte } from '@/components/texte';
import { EMAIL_CONTACT } from '@/data/liste-attente';
import { arrondis, couleurs, espaces, relief } from '@/theme/theme';

// noindex : cette page ne doit jamais apparaître dans Google. Un inconnu qui
// tomberait dessus croirait avoir payé. (Elle est aussi absente du sitemap.)
export function generateMetadata(): Metadata {
  return { title: 'Merci — FitMatch', robots: 'noindex' };
}

export default function Merci() {
  // L'identifiant du paiement, s'il est présent : on l'affiche en petit, utile en cas de question.
  const { session_id: identifiantPaiement } = useLocalSearchParams<{ session_id?: string }>();

  return (
    <>
      <ScrollView style={styles.page} contentContainerStyle={styles.contenu}>
        <View style={styles.colonne}>
          <Texte variante="grandTitre" accessibilityRole="header">
            Bienvenue sur FitMatch Pro
          </Texte>
          <Texte variante="secondaire">
            Ton abonnement est actif. Tu recevras un reçu par e-mail de la part de Stripe, notre prestataire de paiement.
          </Texte>

          {/* Ce qui se passe ensuite : le coach doit savoir quoi faire maintenant. */}
          <View style={styles.carte}>
            <Texte variante="corpsGras">La suite</Texte>
            <Texte variante="secondaire">
              Crée ta vitrine dans l’app : tes disciplines, ton parcours, tes formules. Elle apparaîtra dans le matching dès
              le lancement.
            </Texte>
          </View>

          <Bouton titre="Découvrir l’app" onPress={() => router.replace('/bienvenue')} />

          <Texte variante="legende" style={styles.aide}>
            {`Une question sur ton abonnement ? Écris à ${EMAIL_CONTACT}`}
            {identifiantPaiement ? `\nRéférence du paiement : ${identifiantPaiement}` : ''}
          </Texte>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  contenu: {
    flexGrow: 1,
    justifyContent: 'center', // centre le contenu verticalement
    paddingVertical: espaces.xxl,
  },
  colonne: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    paddingHorizontal: espaces.xl,
    gap: espaces.l,
  },
  carte: {
    gap: espaces.xs,
    padding: espaces.l,
    borderRadius: arrondis.carte,
    ...relief, // surface en relief (ombre douce + reflet)
    backgroundColor: couleurs.fondPanneau,
  },
  aide: {
    textAlign: 'center',
    lineHeight: 18,
  },
});
