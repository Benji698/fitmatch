// Onglet Favoris [F-CLI-07] : les coachs que le client a mis en favori.
// Un appui sur une carte ouvre la vitrine ; le cœur retire le coach des favoris.
// Un compte est obligatoire (sauf en mode démo, sans Supabase).
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { memo, useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEspaceBarreOnglets } from '@/components/barre-onglets';
import { CarteCoach } from '@/components/carte-coach';
import { EnteteApp } from '@/components/entete-app';
import { EtatVide } from '@/components/etat-vide';
import { Icone } from '@/components/icone';
import { Texte } from '@/components/texte';
import { listerCoachs } from '@/data/coachs';
import type { CoachResume } from '@/data/demo';
import { basculerFavori, chargerFavoris, garderFavoris, useIdsFavoris } from '@/data/favoris';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useChargement } from '@/lib/use-chargement';
import { couleurs, espaces, zoneTactile } from '@/theme/theme';

// Fonctions de la liste hors du composant (règle list-performance-function-references).
const cleCoach = (coach: CoachResume) => coach.id;
const Separateur = () => <View style={styles.separateur} />;

export default function Favoris() {
  const { session } = useSession();
  const insets = useSafeAreaInsets();

  // Visiteur : on explique à quoi sert l'onglet et on propose de se connecter.
  if (supabaseConfigure && !session) {
    return (
      <View style={[styles.fond, styles.centrePage]}>
        <EtatVide
          titre="Retrouve tes coachs favoris"
          message="Connecte-toi pour retrouver tes coachs favoris."
          action={{ titre: 'Se connecter', onPress: () => router.push('/connexion') }}
        />
      </View>
    );
  }

  return <ListeFavoris idClient={session?.user.id ?? null} margeHaut={insets.top + espaces.l} />;
}

// Séparé du composant principal : le chargement ne tourne que pour un utilisateur connecté.
function ListeFavoris({ idClient, margeHaut }: { idClient: string | null; margeHaut: number }) {
  const espaceBarre = useEspaceBarreOnglets();
  // Identifiants favoris, toujours à jour (un cœur mis sur une fiche apparaît ici aussitôt).
  const ids = useIdsFavoris();
  // Au premier affichage : on lit les favoris enregistrés, puis la liste des coachs.
  const { donnees: coachs, chargement, erreur, recharger } = useChargement(async () => {
    await chargerFavoris(idClient);
    return listerCoachs();
  });

  // Coachs favoris à afficher. Recalculé seulement quand la liste des favoris ou des coachs change :
  // un cœur retiré fait donc disparaître la carte tout de suite, sans nouveau chargement.
  const favoris = useMemo(() => garderFavoris(coachs ?? [], ids), [coachs, ids]);

  return (
    <View style={styles.fond}>
      {/* ---------- En-tête fixe ---------- */}
      <View style={[styles.entete, { paddingTop: margeHaut }]}>
        <EnteteApp />
        <View style={styles.titre}>
          <Texte variante="titre" accessibilityRole="header">
            Mes favoris
          </Texte>
          {favoris.length > 0 ? (
            <Texte variante="secondaire">
              {favoris.length > 1 ? `${favoris.length} coachs enregistrés` : '1 coach enregistré'}
            </Texte>
          ) : null}
        </View>
      </View>

      {/* ---------- Liste ---------- */}
      {chargement ? (
        <ActivityIndicator color={couleurs.accentTexte} style={styles.roue} />
      ) : erreur ? (
        <EtatVide
          titre="Impossible de charger tes favoris"
          message="Vérifie ta connexion internet puis réessaie."
          action={{ titre: 'Réessayer', onPress: recharger }}
        />
      ) : (
        <FlashList
          data={favoris}
          renderItem={({ item }) => <LigneFavori coach={item} idClient={idClient} />}
          keyExtractor={cleCoach}
          ItemSeparatorComponent={Separateur}
          // La barre d'onglets flotte par-dessus : on laisse sa hauteur libre en bas de la liste.
          contentContainerStyle={[styles.contenuListe, { paddingBottom: espaces.xxl + espaceBarre }]}
          contentInsetAdjustmentBehavior="automatic"
          ListEmptyComponent={
            <EtatVide
              titre="Aucun favori pour l’instant"
              message="Touche le cœur sur la fiche d’un coach pour le retrouver ici."
              action={{ titre: 'Explorer les coachs', onPress: () => router.navigate('/explorer') }}
            />
          }
        />
      )}
    </View>
  );
}

// Une ligne : la carte du coach, avec un cœur posé en bas à droite pour le retirer des favoris.
// "memo" : la ligne ne se redessine que si son coach change (règle list-performance-item-memo).
const LigneFavori = memo(function LigneFavori({ coach, idClient }: { coach: CoachResume; idClient: string | null }) {
  return (
    <View>
      <CarteCoach coach={coach} />
      <Pressable
        // L'erreur éventuelle est déjà gérée : le cœur revient tout seul si la base refuse.
        onPress={() => basculerFavori(idClient, coach.id).catch(() => {})}
        style={({ pressed }) => [styles.coeur, pressed ? styles.appuye : null]}
        accessibilityRole="button"
        accessibilityLabel={`Retirer ${coach.prenom} ${coach.nom} des favoris`}
        hitSlop={4}>
        <Icone nom="favoriPlein" taille={20} couleur={couleurs.surAccent} />
      </Pressable>
    </View>
  );
});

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
  contenuListe: {
    paddingHorizontal: espaces.xl,
  },
  separateur: {
    height: espaces.m,
  },
  roue: {
    marginTop: espaces.xxl,
  },
  coeur: {
    // Posé par-dessus la carte, dans le coin en bas à droite (là où la carte n'a rien).
    position: 'absolute',
    right: espaces.m,
    bottom: espaces.m,
    width: zoneTactile - 4,
    height: zoneTactile - 4,
    borderRadius: (zoneTactile - 4) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // Pastille terre cuite pleine : montre que le coach est bien en favori.
    backgroundColor: couleurs.accent,
    boxShadow: '0 4px 10px rgba(180, 83, 58, 0.30)', // ombre chaude terre cuite
  },
  appuye: {
    opacity: 0.7,
  },
});
