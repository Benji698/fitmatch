// Onglet Demandes [F-CLI-06, F-CLI-08] : les demandes de contact envoyées aux coachs.
// En haut (fixe) : titre et puces de filtre. En dessous : la liste des demandes.
// Un compte est obligatoire (sauf en mode démo, sans Supabase).
import { FlashList } from '@shopify/flash-list';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CarteDemande } from '@/components/carte-demande';
import { EnteteApp } from '@/components/entete-app';
import { EtatVide } from '@/components/etat-vide';
import { Puce } from '@/components/puce';
import { Texte } from '@/components/texte';
import { listerMesDemandes, type DemandeClient, type EtapeDemande } from '@/data/demandes';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useEspaceBarreOnglets } from '@/components/barre-onglets';
import { useChargement } from '@/lib/use-chargement';
import { couleurs, espaces } from '@/theme/theme';

// Chaque filtre regroupe une ou plusieurs étapes ("null" = toutes les demandes).
const FILTRES: { libelle: string; etapes: EtapeDemande[] | null }[] = [
  { libelle: 'Toutes', etapes: null },
  { libelle: 'En attente', etapes: ['attente'] },
  // Acceptées = rendez-vous pas encore passé (à fixer ou à venir).
  { libelle: 'Acceptées', etapes: ['rdvAFixer', 'rdvPrevu'] },
  // Terminées = rendez-vous passé (avis à laisser ou déjà laissé), refusées et annulées.
  { libelle: 'Terminées', etapes: ['avisALaisser', 'terminee', 'refusee', 'annulee'] },
];

// Fonctions de la liste hors du composant (règle list-performance-function-references).
const rendreDemande = ({ item }: { item: DemandeClient }) => <CarteDemande demande={item} />;
const cleDemande = (demande: DemandeClient) => demande.id;
const Separateur = () => <View style={styles.separateur} />;

export default function DemandesClient() {
  const { session } = useSession();
  const insets = useSafeAreaInsets();

  // Visiteur : on explique à quoi sert l'onglet et on propose de se connecter.
  if (supabaseConfigure && !session) {
    return (
      <View style={[styles.fond, styles.centrePage]}>
        <EtatVide
          titre="Retrouve tes demandes ici"
          message="Connecte-toi pour contacter des coachs et suivre leurs réponses."
          action={{ titre: 'Se connecter', onPress: () => router.push('/connexion') }}
        />
      </View>
    );
  }

  return <ListeDemandes idClient={session?.user.id ?? null} margeHaut={insets.top + espaces.l} />;
}

// Séparé du composant principal : les hooks de chargement ne tournent que pour un utilisateur connecté.
function ListeDemandes({ idClient, margeHaut }: { idClient: string | null; margeHaut: number }) {
  const [filtre, setFiltre] = useState(FILTRES[0]);
  const espaceBarre = useEspaceBarreOnglets();
  const { donnees: demandes, chargement, erreur, recharger } = useChargement(() => listerMesDemandes(idClient));

  // Quand on revient sur l'onglet (par exemple après avoir envoyé une demande), on recharge la liste.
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

  // Demandes du filtre choisi. useMemo : on ne refait le calcul que si la liste ou le filtre change.
  const visibles = useMemo(() => {
    const liste = demandes ?? [];
    const etapes = filtre.etapes;
    const filtrees = etapes ? liste.filter((d) => etapes.includes(d.etape)) : liste;
    // Les avis à laisser passent en premier : c'est la seule action qui attend le client.
    // [...filtrees] fait une copie avant de trier, pour ne pas abîmer la liste d'origine ;
    // les autres gardent leur ordre, du plus récent au plus ancien.
    // (Pas de toSorted : le moteur JavaScript de l'app iPhone ne le connaît pas et l'écran plantait.)
    return [...filtrees].sort((a, b) => Number(b.etape === 'avisALaisser') - Number(a.etape === 'avisALaisser'));
  }, [demandes, filtre]);

  // Nombre de rendez-vous passés qui attendent un avis, rappelé sous le titre.
  const avisEnAttente = (demandes ?? []).filter((d) => d.etape === 'avisALaisser').length;

  return (
    <View style={styles.fond}>
      {/* ---------- En-tête fixe ---------- */}
      <View style={[styles.entete, { paddingTop: margeHaut }]}>
        <EnteteApp />
        <View style={styles.titre}>
          <Texte variante="titre">Mes demandes</Texte>
          {avisEnAttente > 0 ? (
            <Texte variante="secondaire">
              {avisEnAttente > 1
                ? `${avisEnAttente} rendez-vous passés attendent ton avis`
                : '1 rendez-vous passé attend ton avis'}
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
      {/* La roue ne s'affiche qu'au premier chargement : en rechargeant, on garde l'ancienne liste à l'écran. */}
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
          // La barre d'onglets flotte par-dessus : on laisse sa hauteur libre en bas de la liste.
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
                message="Quand tu contactes un coach, ta demande et sa réponse apparaissent ici."
                action={{ titre: 'Explorer les coachs', onPress: () => router.navigate('/explorer') }}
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
    paddingBottom: espaces.xxl,
  },
  separateur: {
    height: espaces.m,
  },
  roue: {
    marginTop: espaces.xxl,
  },
});
