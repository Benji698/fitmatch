// Onglet Demandes de l'espace coach [F-ESP-02] (ticket F-01) : les demandes reçues des clients.
// En haut (fixe) : titre, nombre de demandes à traiter et puces de filtre. En dessous : la liste.
// Un compte coach est obligatoire (sauf en mode démo, sans Supabase : le coach est alors Léa Martin).
import { FlashList } from '@shopify/flash-list';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEspaceBarreOnglets } from '@/components/barre-onglets';
import { CarteDemandeRecue } from '@/components/carte-demande-recue';
import { EtatVide } from '@/components/etat-vide';
import { Puce } from '@/components/puce';
import { Texte } from '@/components/texte';
import type { StatutDemande } from '@/data/demandes';
import { listerDemandesRecues, type DemandeRecue } from '@/data/demandes-recues';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useChargement } from '@/lib/use-chargement';
import { couleurs, espaces } from '@/theme/theme';

// Chaque filtre regroupe un ou plusieurs statuts ("null" = toutes les demandes).
const FILTRES: { libelle: string; statuts: StatutDemande[] | null }[] = [
  { libelle: 'Toutes', statuts: null },
  { libelle: 'À traiter', statuts: ['envoyee'] },
  { libelle: 'Acceptées', statuts: ['acceptee'] },
  { libelle: 'Refusées', statuts: ['refusee', 'annulee'] },
];

// Fonctions de la liste hors du composant (règle list-performance-function-references).
const rendreDemande = ({ item }: { item: DemandeRecue }) => <CarteDemandeRecue demande={item} />;
const cleDemande = (demande: DemandeRecue) => demande.id;
const Separateur = () => <View style={styles.separateur} />;

export default function DemandesCoach() {
  const { session } = useSession();
  const insets = useSafeAreaInsets();

  // Pas connecté (hors démo) : on explique l'onglet et on propose de se connecter.
  if (supabaseConfigure && !session) {
    return (
      <View style={[styles.fond, styles.centrePage]}>
        <EtatVide
          titre="Tes demandes de clients arrivent ici"
          message="Connecte-toi à ton compte coach pour les lire et y répondre."
          action={{ titre: 'Se connecter', onPress: () => router.push('/connexion') }}
        />
      </View>
    );
  }

  return <ListeDemandes idCoach={session?.user.id ?? null} margeHaut={insets.top + espaces.l} />;
}

function ListeDemandes({ idCoach, margeHaut }: { idCoach: string | null; margeHaut: number }) {
  const [filtre, setFiltre] = useState(FILTRES[0]);
  const espaceBarre = useEspaceBarreOnglets();
  const { donnees: demandes, chargement, erreur, recharger } = useChargement(() => listerDemandesRecues(idCoach));

  // Au retour sur l'onglet (par exemple après avoir accepté une demande), on recharge la liste.
  // "premierAffichage" évite un double chargement à l'ouverture : useChargement charge déjà une fois.
  const premierAffichage = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (premierAffichage.current) {
        premierAffichage.current = false;
        return;
      }
      recharger();
    }, [recharger]),
  );

  // Demandes du filtre choisi. Celles à traiter passent en premier : c'est le travail du coach.
  const visibles = useMemo(() => {
    const liste = demandes ?? [];
    const statuts = filtre.statuts;
    const filtrees = statuts ? liste.filter((d) => statuts.includes(d.statut)) : liste;
    // [...filtrees] : copie avant de trier (pas de toSorted, inconnu du moteur JavaScript de l'iPhone).
    return [...filtrees].sort((a, b) => Number(b.statut === 'envoyee') - Number(a.statut === 'envoyee'));
  }, [demandes, filtre]);

  const aTraiter = (demandes ?? []).filter((d) => d.statut === 'envoyee').length;

  return (
    <View style={styles.fond}>
      {/* ---------- En-tête fixe ---------- */}
      <View style={[styles.entete, { paddingTop: margeHaut }]}>
        <View style={styles.titre}>
          <Texte variante="titre">Demandes reçues</Texte>
          {demandes ? (
            <Texte variante="secondaire">
              {aTraiter === 0
                ? 'Tu as répondu à toutes tes demandes.'
                : aTraiter === 1
                  ? '1 demande attend ta réponse'
                  : `${aTraiter} demandes attendent ta réponse`}
            </Texte>
          ) : null}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.lignePuces}
          contentContainerStyle={styles.puces}>
          {FILTRES.map((f) => (
            <Puce key={f.libelle} libelle={f.libelle} selectionnee={f === filtre} onPress={() => setFiltre(f)} />
          ))}
        </ScrollView>
      </View>

      {/* ---------- Liste ---------- */}
      {chargement && !demandes ? (
        <ActivityIndicator color={couleurs.accentTexte} style={styles.roue} />
      ) : erreur ? (
        <EtatVide
          titre="Impossible de charger tes demandes"
          message="Vérifie ta connexion internet puis réessaie."
          action={{ titre: 'Réessayer', onPress: recharger }}
        />
      ) : (
        <FlashList
          data={visibles}
          renderItem={rendreDemande}
          keyExtractor={cleDemande}
          ItemSeparatorComponent={Separateur}
          contentContainerStyle={[styles.contenuListe, { paddingBottom: espaces.xxl + espaceBarre }]}
          contentInsetAdjustmentBehavior="automatic"
          ListEmptyComponent={
            // Deux cas : aucune demande du tout, ou aucune dans le filtre choisi.
            demandes && demandes.length > 0 ? (
              <EtatVide
                titre="Rien dans cette catégorie"
                message="Tes autres demandes sont dans les autres filtres."
                action={{ titre: 'Voir toutes mes demandes', onPress: () => setFiltre(FILTRES[0]) }}
              />
            ) : (
              <EtatVide
                titre="Aucune demande pour l’instant"
                message="Partage le lien de ta vitrine : les clients qui te contactent apparaîtront ici."
                action={{ titre: 'Voir ma vitrine', onPress: () => router.navigate('/pro/vitrine') }}
              />
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  centrePage: {
    justifyContent: 'center',
    padding: espaces.xl,
  },
  entete: {
    paddingHorizontal: espaces.xl,
    paddingBottom: espaces.m,
    gap: espaces.m,
  },
  titre: {
    gap: 2,
  },
  lignePuces: {
    marginHorizontal: -espaces.xl,
    flexGrow: 0,
  },
  puces: {
    gap: espaces.s,
    paddingHorizontal: espaces.xl,
  },
  contenuListe: {
    paddingHorizontal: espaces.xl,
  },
  separateur: {
    height: espaces.m,
  },
  roue: {
    marginTop: espaces.xxl,
  },
});
