// Carte résumée d'un coach, utilisée dans les listes (accueil, explorer, favoris…).
// Mise en page de la maquette Explorer : avatar carré, nom et prix en haut,
// disciplines, puis ville et note, et le badge "Diplôme vérifié" s'il y a lieu.
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icone } from '@/components/icone';
import { Texte } from '@/components/texte';
import type { CoachResume } from '@/data/demo';
import { note, prix } from '@/lib/format';
import { arrondis, couleurs, espaces, polices, relief } from '@/theme/theme';

type Props = {
  coach: CoachResume;
};

// "memo" évite de redessiner la carte si ses données n'ont pas changé :
// utile dans les longues listes (règle list-performance-item-memo).
export const CarteCoach = memo(function CarteCoach({ coach }: Props) {
  // Initiales affichées tant qu'il n'y a pas de photo (ex. "LM" pour Léa Martin).
  const initiales = `${coach.prenom[0]}${coach.nom[0]}`;

  return (
    // Un appui ouvre la vitrine : /coach/<slug>.
    // (router.push plutôt que <Link asChild>, qui perd le style "appuyé" sur le web.)
    <Pressable
      onPress={() => router.push({ pathname: '/coach/[slug]', params: { slug: coach.slug } })}
      style={({ pressed }) => [styles.carte, pressed ? styles.appuyee : null]}
      accessibilityRole="link"
      accessibilityLabel={`${coach.prenom} ${coach.nom}, ${coach.disciplinePrincipale}, ${coach.ville}`}>
      <View style={styles.avatar}>
        <Texte style={styles.initiales}>{initiales}</Texte>
      </View>

      <View style={styles.infos}>
        {/* Ligne du haut : nom (+ badge Pro) à gauche, prix à droite. */}
        <View style={styles.ligneHaut}>
          <View style={styles.nom}>
            <Texte variante="nom" numberOfLines={1} style={styles.texteNom}>
              {`${coach.prenom} ${coach.nom}`}
            </Texte>
            {coach.proVerifie ? <Icone nom="verifie" taille={16} couleur={couleurs.accentTexte} /> : null}
          </View>
          {coach.prixDepuis !== null ? (
            <Texte variante="corpsGras">{`dès ${prix(coach.prixDepuis)}`}</Texte>
          ) : null}
        </View>

        <Texte variante="petit" numberOfLines={1} style={styles.disciplines}>
          {coach.disciplines.join(', ')}
        </Texte>

        <View style={styles.ligneMeta}>
          <Icone nom="position" taille={13} couleur={couleurs.texteDiscret} />
          <Texte variante="legende">{coach.ville}</Texte>
          {/* Ternaire (et pas &&) : soit la note, soit "Nouveau". */}
          {coach.note !== null ? (
            <>
              <Icone nom="etoile" taille={13} couleur={couleurs.texte} />
              <Texte variante="legende">{`${note(coach.note)} (${coach.nombreAvis} avis)`}</Texte>
            </>
          ) : (
            <Texte variante="legende" style={styles.nouveau}>
              Nouveau
            </Texte>
          )}
        </View>

        {coach.diplomeVerifie ? (
          <View style={styles.badge}>
            <Texte style={styles.texteBadge}>Diplôme vérifié</Texte>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    gap: espaces.m,
    padding: 10,
    borderRadius: arrondis.carte,
    borderCurve: 'continuous', // coins arrondis "à la Apple", plus doux
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  appuyee: {
    backgroundColor: couleurs.verreFort,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: couleurs.avatar, // carré noir des initiales
    alignItems: 'center',
    justifyContent: 'center',
  },
  initiales: {
    fontFamily: polices.titreMoyen,
    fontSize: 24,
    color: couleurs.texteSurAvatar, // initiales crème sur le carré vert sauge
  },
  infos: {
    flex: 1, // prend toute la place restante à droite de l'avatar
    gap: 3,
  },
  ligneHaut: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: espaces.s,
  },
  nom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.xs,
    flexShrink: 1, // un nom trop long rétrécit au lieu de pousser le prix hors de la carte
  },
  texteNom: {
    flexShrink: 1,
  },
  disciplines: {
    color: couleurs.texteSecondaire,
  },
  ligneMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.xs,
  },
  nouveau: {
    color: couleurs.accentTexte,
  },
  badge: {
    alignSelf: 'flex-start', // la bulle prend la largeur de son texte, pas toute la ligne
    marginTop: 2,
    // Badge en simple texte vert, sans fond (style sobre de la direction artistique).
  },
  texteBadge: {
    fontFamily: polices.semiGras,
    fontSize: 11,
    color: couleurs.accentTexte,
  },
});
