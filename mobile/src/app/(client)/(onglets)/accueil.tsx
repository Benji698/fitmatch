// Accueil client [F-CLI-01] : point d'entrée de l'app pour les clients et les visiteurs.
// Contenu : recherche, disciplines populaires, accès au matching, coachs mis en avant.
// Pour l'instant avec des données de démonstration (src/data/demo.ts).
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CarteCoach } from '@/components/carte-coach';
import { Carte } from '@/components/carte';
import { Ecran } from '@/components/ecran';
import { EnteteApp } from '@/components/entete-app';
import { Icone } from '@/components/icone';
import { Puce } from '@/components/puce';
import { Texte } from '@/components/texte';
import { Bouton } from '@/components/bouton';
import { listerCoachs } from '@/data/coachs';
import { DISCIPLINES_POPULAIRES } from '@/data/demo';
import { useChargement } from '@/lib/use-chargement';
import { useSession } from '@/lib/session';
import { arrondis, couleurs, espaces, relief, zoneTactile } from '@/theme/theme';

export default function Accueil() {
  const { session } = useSession();
  // Charge la liste des coachs (démo pour l'instant, Supabase plus tard).
  const { donnees: coachs } = useChargement(listerCoachs);
  // Prénom enregistré à l'inscription (voir inscription.tsx). Absent en mode visiteur.
  const prenom = session?.user.user_metadata?.prenom as string | undefined;

  return (
    <Ecran>
      {/* En-tête : « FitMatch » + cloche des notifications, puis la salutation. */}
      <EnteteApp
        droite={
          <Pressable
            style={styles.boutonRond}
            onPress={() => router.push('/notifications')}
            accessibilityRole="button"
            accessibilityLabel="Notifications">
            <Icone nom="cloche" />
          </Pressable>
        }
      />
      <View style={styles.salutation}>
        <Texte variante="secondaire">{prenom ? `Salut ${prenom}` : 'Bienvenue'}</Texte>
        <Texte variante="grandTitre">Trouve ton coach</Texte>
      </View>

      {/* Fausse barre de recherche : un appui ouvre l'onglet Explorer, où se fait la vraie recherche. */}
      <Pressable
        style={styles.recherche}
        onPress={() => router.navigate('/explorer')}
        accessibilityRole="search"
        accessibilityLabel="Rechercher un coach">
        <Icone nom="recherche" couleur={couleurs.texteDiscret} />
        <Texte variante="secondaire">Discipline, ville, nom…</Texte>
      </Pressable>

      {/* Disciplines populaires, en ligne qui défile horizontalement. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        // Marges négatives : la ligne déborde jusqu'aux bords de l'écran pour un défilement plus naturel.
        style={styles.ligneDefilante}
        contentContainerStyle={styles.puces}>
        {DISCIPLINES_POPULAIRES.map((discipline) => (
          <Puce
            key={discipline}
            libelle={discipline}
            selectionnee={false}
            onPress={() => router.navigate({ pathname: '/explorer', params: { discipline } })}
          />
        ))}
      </ScrollView>

      {/* Bloc matching [F-CLI-06] : questionnaire pour être guidé. */}
      <Carte>
        <Texte variante="sousTitre">Tu ne sais pas par où commencer ?</Texte>
        <Texte variante="secondaire">Réponds à 5 questions, on te propose les coachs qui te correspondent.</Texte>
        <Bouton titre="Lancer le matching" onPress={() => router.push('/matching')} />
      </Carte>

      <Texte variante="titre">Près de chez toi</Texte>
      {/* Liste courte (quelques cartes) : un simple map suffit.
          Pour les longues listes (Explorer), on utilisera une liste virtualisée. */}
      <View style={styles.liste}>
        {/* Pendant le chargement, une roue ; ensuite les 3 premiers coachs. */}
        {coachs ? (
          coachs.slice(0, 3).map((coach) => <CarteCoach key={coach.id} coach={coach} />)
        ) : (
          <ActivityIndicator color={couleurs.accentTexte} />
        )}
      </View>
      <Bouton titre="Voir tous les coachs" style="secondaire" onPress={() => router.navigate('/explorer')} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  salutation: {
    gap: 2,
  },
  boutonRond: {
    width: zoneTactile,
    height: zoneTactile,
    borderRadius: zoneTactile / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  recherche: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.s,
    height: 52,
    paddingHorizontal: espaces.l,
    borderRadius: arrondis.champ,
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  ligneDefilante: {
    marginHorizontal: -espaces.xl,
  },
  puces: {
    gap: espaces.s,
    paddingHorizontal: espaces.xl,
  },
  liste: {
    gap: espaces.m,
  },
});
