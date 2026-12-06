// Onglet Explorer [F-CLI-02, F-CLI-03] : la recherche complète de coachs.
// En haut (fixe) : titre, champ de recherche, puces de filtres, nombre de résultats et tri.
// En dessous : la liste des coachs, qui défile.
import { FlashList } from '@shopify/flash-list';
import { router, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CarteCoach } from '@/components/carte-coach';
import { EnteteApp } from '@/components/entete-app';
import { EtatVide } from '@/components/etat-vide';
import { Icone } from '@/components/icone';
import { Puce } from '@/components/puce';
import { Texte } from '@/components/texte';
import { listerCoachs } from '@/data/coachs';
import { DISCIPLINES_POPULAIRES, type CoachResume } from '@/data/demo';
import { useEspaceBarreOnglets } from '@/components/barre-onglets';
import { useChargement } from '@/lib/use-chargement';
import { arrondis, couleurs, espaces, polices, relief, tailles, zoneTactile } from '@/theme/theme';

// Les tris proposés, dans l'ordre où le bouton les fait défiler.
const TRIS = ['Pertinence', 'Mieux notés', 'Prix croissant'] as const;
type Tri = (typeof TRIS)[number];

// Expression qui repère les accents une fois le texte décomposé ("é" -> "e" + accent).
// Créée une seule fois, hors des fonctions (règle js-hoist-regexp).
const ACCENTS = /[̀-ͯ]/g;

// "Léa" -> "lea" : permet de trouver "Léa" en tapant "lea".
function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(ACCENTS, '').toLowerCase().trim();
}

// Applique la recherche, les filtres et le tri. Fonction "pure" : mêmes entrées = même résultat.
function filtrerEtTrier(
  coachs: CoachResume[],
  recherche: string,
  discipline: string | undefined,
  diplomeVerifie: boolean,
  tri: Tri,
): CoachResume[] {
  const cherche = normaliser(recherche);

  const resultat = coachs.filter((coach) => {
    if (discipline && !coach.disciplines.includes(discipline)) return false;
    if (diplomeVerifie && !coach.diplomeVerifie) return false;
    if (!cherche) return true;
    // On cherche dans le nom, les disciplines et la ville.
    const texte = normaliser(`${coach.prenom} ${coach.nom} ${coach.disciplines.join(' ')} ${coach.ville}`);
    return texte.includes(cherche);
  });

  // [...resultat] fait une copie : on ne modifie jamais le tableau d'origine.
  if (tri === 'Mieux notés') {
    // Les coachs sans avis (note null) passent en dernier.
    return [...resultat].sort((a, b) => (b.note ?? -1) - (a.note ?? -1));
  }
  if (tri === 'Prix croissant') {
    return [...resultat].sort((a, b) => (a.prixDepuis ?? Infinity) - (b.prixDepuis ?? Infinity));
  }
  return resultat;
}

// Fonctions de la liste définies hors du composant : elles ne sont pas recréées
// à chaque affichage (règle list-performance-function-references).
const rendreCoach = ({ item }: { item: CoachResume }) => <CarteCoach coach={item} />;
const cleCoach = (coach: CoachResume) => coach.id;
const Separateur = () => <View style={styles.separateur} />;

export default function Explorer() {
  const insets = useSafeAreaInsets();
  const espaceBarre = useEspaceBarreOnglets();

  // La discipline filtrée est rangée dans l'adresse (/explorer?discipline=Yoga) :
  // l'accueil peut ainsi ouvrir Explorer déjà filtré.
  const { discipline } = useLocalSearchParams<{ discipline?: string }>();
  const choisirDiscipline = (valeur: string) => {
    // Un deuxième appui sur la même puce retire le filtre.
    router.setParams({ discipline: valeur === discipline ? undefined : valeur });
  };

  const [recherche, setRecherche] = useState('');
  const [diplomeVerifie, setDiplomeVerifie] = useState(false);
  const [tri, setTri] = useState<Tri>('Pertinence');

  // useDeferredValue : le champ de saisie se met à jour tout de suite,
  // la liste un instant après. La frappe reste fluide même avec beaucoup de coachs.
  const rechercheDifferee = useDeferredValue(recherche);

  const { donnees: coachs, chargement, erreur, recharger } = useChargement(listerCoachs);

  // useMemo : on ne refait le filtrage que si l'une des valeurs listées change.
  const resultats = useMemo(
    () => filtrerEtTrier(coachs ?? [], rechercheDifferee, discipline, diplomeVerifie, tri),
    [coachs, rechercheDifferee, discipline, diplomeVerifie, tri],
  );

  const toutEffacer = () => {
    setRecherche('');
    setDiplomeVerifie(false);
    router.setParams({ discipline: undefined });
  };

  // Le bouton de tri passe au tri suivant, et revient au premier après le dernier.
  const triSuivant = () => setTri(TRIS[(TRIS.indexOf(tri) + 1) % TRIS.length]);

  // Nombre de filtres actifs, affiché en pastille sur le bouton Filtres.
  const nbFiltres = (discipline ? 1 : 0) + (diplomeVerifie ? 1 : 0);

  return (
    <View style={styles.fond}>
      {/* ---------- En-tête fixe ---------- */}
      <View style={[styles.entete, { paddingTop: insets.top + espaces.l }]}>
        <EnteteApp />
        <Texte variante="titre">Explorer</Texte>

        <View style={styles.ligneRecherche}>
          <View style={[styles.champ, recherche ? styles.champActif : null]}>
            <Icone nom="recherche" couleur={couleurs.texteDiscret} />
            <TextInput
              value={recherche}
              onChangeText={setRecherche}
              placeholder="Discipline, coach ou ville"
              placeholderTextColor={couleurs.texteDiscret}
              style={styles.saisie}
              returnKeyType="search"
              autoCorrect={false}
              clearButtonMode="while-editing" // petite croix pour effacer (iPhone)
              accessibilityLabel="Rechercher un coach"
            />
          </View>
          <Pressable
            style={styles.boutonFiltres}
            onPress={() => router.push('/filtres')}
            accessibilityRole="button"
            accessibilityLabel={`Filtres, ${nbFiltres} actifs`}>
            <Icone nom="filtres" />
            {nbFiltres > 0 ? (
              <View style={styles.pastille}>
                <Texte style={styles.textePastille}>{String(nbFiltres)}</Texte>
              </View>
            ) : null}
          </Pressable>
        </View>

        {/* Puces de filtres rapides, qui défilent à l'horizontale. */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.lignePuces}
          contentContainerStyle={styles.puces}
          keyboardShouldPersistTaps="handled">
          <Puce libelle="Diplôme vérifié" selectionnee={diplomeVerifie} onPress={() => setDiplomeVerifie(!diplomeVerifie)} />
          {DISCIPLINES_POPULAIRES.map((nom) => (
            <Puce key={nom} libelle={nom} selectionnee={nom === discipline} onPress={() => choisirDiscipline(nom)} />
          ))}
        </ScrollView>

        <View style={styles.ligneTri}>
          <Texte variante="secondaire">
            {resultats.length > 1 ? `${resultats.length} coachs` : `${resultats.length} coach`}
          </Texte>
          <Pressable
            style={styles.boutonTri}
            onPress={triSuivant}
            accessibilityRole="button"
            accessibilityLabel={`Trier par : ${tri}. Appuie pour changer.`}>
            <Texte style={styles.texteTri}>{`Trier : ${tri}`}</Texte>
          </Pressable>
        </View>
      </View>

      {/* ---------- Liste ---------- */}
      {chargement ? (
        <ActivityIndicator color={couleurs.accentTexte} style={styles.centre} />
      ) : erreur ? (
        <EtatVide
          titre="Impossible de charger les coachs"
          message="Vérifie ta connexion internet puis réessaie."
          action={{ titre: 'Réessayer', onPress: recharger }}
        />
      ) : (
        // FlashList = liste "virtualisée" : seules les cartes visibles sont dessinées.
        // Indispensable quand il y aura des centaines de coachs (règle list-performance-virtualize).
        <FlashList
          data={resultats}
          renderItem={rendreCoach}
          keyExtractor={cleCoach}
          ItemSeparatorComponent={Separateur}
          // La barre d'onglets flotte par-dessus : on laisse sa hauteur libre en bas de la liste.
          contentContainerStyle={[styles.contenuListe, { paddingBottom: espaces.xxl + espaceBarre }]}
          contentInsetAdjustmentBehavior="automatic" // laisse la place à la barre d’accueil de l’iPhone
          keyboardDismissMode="on-drag" // faire défiler ferme le clavier
          ListEmptyComponent={
            <EtatVide
              titre="Aucun coach trouvé"
              message="Essaie une autre recherche ou retire un filtre."
              action={{ titre: 'Tout effacer', onPress: toutEffacer }}
            />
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
  entete: {
    paddingHorizontal: espaces.xl,
    paddingBottom: espaces.m,
    gap: espaces.m,
  },
  ligneRecherche: {
    flexDirection: 'row',
    gap: espaces.s,
  },
  champ: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: espaces.l,
    borderRadius: arrondis.champ,
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  champActif: {
    borderWidth: 1.5,
    borderColor: couleurs.accentTexte, // contour vert quand une recherche est saisie
  },
  saisie: {
    flex: 1,
    height: '100%',
    color: couleurs.texte,
    fontFamily: polices.normal,
    fontSize: tailles.corps, // 16 minimum : sinon l'iPhone zoome sur le champ
  },
  boutonFiltres: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  pastille: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.accent,
  },
  textePastille: {
    fontFamily: polices.gras,
    fontSize: 11,
    color: couleurs.surAccent,
  },
  lignePuces: {
    marginHorizontal: -espaces.xl, // la ligne déborde jusqu'aux bords de l'écran
    flexGrow: 0,
  },
  puces: {
    gap: espaces.s,
    paddingHorizontal: espaces.xl,
  },
  ligneTri: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  boutonTri: {
    minHeight: zoneTactile,
    justifyContent: 'center',
    paddingHorizontal: espaces.m,
    borderRadius: arrondis.bouton,
    ...relief, // surface en relief (ombre douce + reflet)
    backgroundColor: couleurs.verreLeger,
  },
  texteTri: {
    fontFamily: polices.semiGras,
    fontSize: 13,
    color: couleurs.texte,
  },
  contenuListe: {
    paddingHorizontal: espaces.xl,
    paddingBottom: espaces.xxl,
  },
  separateur: {
    height: 10,
  },
  centre: {
    marginTop: espaces.xxl,
  },
});
