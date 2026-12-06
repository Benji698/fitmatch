// Écran « Tes coachs » : résultats du matching [F-CLI-05].
// Les coachs sont triés par score, avec « 92 % compatible » et la raison principale.
// Les réponses du questionnaire arrivent dans l'adresse (?objectif=…&lieux=…).
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { CarteCoach } from '@/components/carte-coach';
import { Ecran } from '@/components/ecran';
import { EtatVide } from '@/components/etat-vide';
import { Texte } from '@/components/texte';
import { depuisParametres, libelleObjectif, matcherCoachs, type ResultatMatching } from '@/data/matching';
import { useChargement } from '@/lib/use-chargement';
import { arrondis, couleurs, espaces, polices } from '@/theme/theme';

export default function ResultatsMatching() {
  const params = useLocalSearchParams<Record<string, string>>();
  const reponses = depuisParametres(params);
  const { donnees: resultats, chargement, erreur, recharger } = useChargement(() => matcherCoachs(reponses));

  // replace : on remplace les résultats par un questionnaire vierge (pas d'empilement d'écrans).
  const refaire = () => router.replace('/matching');

  if (chargement) {
    return <ActivityIndicator color={couleurs.accentTexte} style={styles.roue} />;
  }

  if (erreur || !resultats) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Impossible de charger les coachs"
          message="Vérifie ta connexion internet puis réessaie."
          action={{ titre: 'Réessayer', onPress: recharger }}
        />
      </View>
    );
  }

  if (resultats.length === 0) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Aucun coach ne correspond encore"
          message="Essaie avec un budget plus large ou d’autres lieux d’entraînement."
          action={{ titre: 'Refaire le questionnaire', onPress: refaire }}
        />
      </View>
    );
  }

  const objectif = libelleObjectif(reponses.objectif);

  return (
    <Ecran enTete piedDePage={<Bouton titre="Refaire le questionnaire" style="secondaire" onPress={refaire} />}>
      <View style={styles.entete}>
        <Texte variante="titre" accessibilityRole="header">
          {resultats.length === 1 ? '1 coach pour toi' : `${resultats.length} coachs pour toi`}
        </Texte>
        <Texte variante="secondaire">
          {objectif ? `Objectif : ${objectif.toLowerCase()}. Du plus au moins compatible.` : 'Du plus au moins compatible.'}
        </Texte>
      </View>

      {resultats.map((resultat, index) => (
        <Resultat key={resultat.coach.id} resultat={resultat} meilleur={index === 0} />
      ))}
    </Ecran>
  );
}

// Un résultat : la ligne « 92 % compatible · raison », puis la carte du coach (qui ouvre sa vitrine).
function Resultat({ resultat, meilleur }: { resultat: ResultatMatching; meilleur: boolean }) {
  return (
    <View style={styles.resultat}>
      <View style={styles.ligneScore}>
        {/* Le meilleur résultat a une pastille pleine, les autres une pastille légère. */}
        <View style={[styles.pastille, meilleur ? styles.pastillePleine : null]}>
          <Texte style={[styles.texteScore, meilleur ? styles.texteScorePlein : null]}>
            {`${resultat.score} % compatible`}
          </Texte>
        </View>
        <Texte variante="petit" numberOfLines={1} style={styles.raison}>
          {resultat.raison}
        </Texte>
      </View>
      <CarteCoach coach={resultat.coach} />
    </View>
  );
}

const styles = StyleSheet.create({
  roue: {
    marginTop: espaces.xxl,
  },
  centrePage: {
    flex: 1,
    justifyContent: 'center',
    padding: espaces.xl,
    backgroundColor: couleurs.fond,
  },
  entete: {
    gap: espaces.xs,
  },
  resultat: {
    gap: espaces.s,
  },
  ligneScore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.s,
  },
  pastille: {
    paddingHorizontal: espaces.m,
    paddingVertical: 4,
    borderRadius: arrondis.bouton,
    backgroundColor: couleurs.accentDoux,
  },
  pastillePleine: {
    backgroundColor: couleurs.accent,
  },
  texteScore: {
    fontFamily: polices.gras,
    fontSize: 13,
    color: couleurs.texte, // texte foncé sur la pastille légère
  },
  texteScorePlein: {
    color: couleurs.surAccent, // texte crème sur la pastille terre cuite
  },
  raison: {
    flex: 1, // une raison trop longue est coupée avec « … » au lieu de déborder
  },
});
