// Carte d'une demande de contact dans l'onglet Demandes (côté client).
// En haut : avatar, nom du coach, discipline et date d'envoi. En dessous : l'étape de la demande.
// Quand le rendez-vous est passé et qu'aucun avis n'a été laissé, un bouton « Laisser un avis » apparaît.
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Texte } from '@/components/texte';
import type { DemandeClient, EtapeDemande } from '@/data/demandes';
import { dateCourte, dateHeure } from '@/lib/format';
import { arrondis, boutonPlein, couleurs, espaces, polices, relief, texteSurBouton } from '@/theme/theme';

// Texte du badge selon l'étape. Fonction hors du composant : elle n'est pas recréée à chaque affichage.
function libelleEtape(etape: EtapeDemande, dateRendezVous: string | null): string {
  switch (etape) {
    case 'attente':
      return 'En attente de réponse';
    case 'rdvAFixer':
      return 'Acceptée · rendez-vous à fixer';
    case 'rdvPrevu':
      return `Rendez-vous ${dateHeure(dateRendezVous!)}`;
    case 'avisALaisser':
      return 'Rendez-vous passé';
    case 'terminee':
      return 'Avis publié';
    case 'refusee':
      return 'Refusée';
    case 'annulee':
      return 'Annulée';
  }
}

// Couleurs du badge : orange pour ce qui avance, vert pour un rendez-vous, gris pour le reste.
function styleEtape(etape: EtapeDemande) {
  if (etape === 'rdvPrevu' || etape === 'avisALaisser') return styles.badgeSucces;
  if (etape === 'rdvAFixer' || etape === 'attente') return styles.badgeAccent;
  return styles.badgeNeutre;
}

export const CarteDemande = memo(function CarteDemande({ demande }: { demande: DemandeClient }) {
  const { coach } = demande;
  const avisPossible = demande.etape === 'avisALaisser';

  return (
    // Un appui sur la carte ouvre le détail de la demande.
    <Pressable
      onPress={() => router.push({ pathname: '/demande/[id]', params: { id: demande.id } })}
      style={({ pressed }) => [styles.carte, avisPossible ? styles.carteAvis : null, pressed ? styles.appuyee : null]}
      accessibilityRole="link"
      accessibilityLabel={`Demande à ${coach.prenom} ${coach.nom}, ${libelleEtape(demande.etape, demande.dateRendezVous)}`}>
      <View style={styles.haut}>
        <View style={styles.avatar}>
          <Texte style={styles.initiales}>{`${coach.prenom[0]}${coach.nom[0] ?? ''}`}</Texte>
        </View>
        <View style={styles.infos}>
          <Texte variante="nom" numberOfLines={1}>{`${coach.prenom} ${coach.nom}`}</Texte>
          <Texte variante="secondaire" numberOfLines={1}>
            {demande.discipline ? `${demande.discipline} · envoyée le ${dateCourte(demande.dateEnvoi)}` : `Envoyée le ${dateCourte(demande.dateEnvoi)}`}
          </Texte>
        </View>
      </View>

      <View style={[styles.badge, styleEtape(demande.etape)]}>
        <Texte style={styles.texteBadge}>{libelleEtape(demande.etape, demande.dateRendezVous)}</Texte>
      </View>

      {/* Bouton d'avis : seulement après le rendez-vous (règle RG15), jamais sur un simple contact. */}
      {avisPossible ? (
        <Pressable
          onPress={() => router.push({ pathname: '/avis/nouveau/[demandeId]', params: { demandeId: demande.id } })}
          style={({ pressed }) => [styles.boutonAvis, pressed ? styles.appuyee : null]}
          accessibilityRole="button">
          <Texte style={styles.texteBoutonAvis}>{`Laisser un avis à ${coach.prenom}`}</Texte>
        </Pressable>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  carte: {
    gap: espaces.m,
    padding: espaces.l,
    borderRadius: arrondis.carte,
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  carteAvis: {
    borderWidth: 1.5,
    borderColor: couleurs.accentTexte, // la carte qui attend une action ressort en vert
  },
  appuyee: {
    opacity: 0.85,
  },
  haut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.avatar, // carré noir des initiales
  },
  initiales: {
    fontFamily: polices.titreMoyen,
    fontSize: 17,
    color: couleurs.texteSurAvatar, // initiales crème sur le carré vert sauge
  },
  infos: {
    flex: 1,
    gap: 2,
  },
  badge: {
    alignSelf: 'flex-start', // le badge prend seulement la largeur de son texte
    paddingHorizontal: espaces.m,
    paddingVertical: 6,
    borderRadius: arrondis.bouton,
  },
  badgeAccent: {
    backgroundColor: couleurs.accentDoux,
  },
  badgeSucces: {
    backgroundColor: couleurs.succesFond,
  },
  badgeNeutre: {
    backgroundColor: couleurs.verreFort,
  },
  texteBadge: {
    fontFamily: polices.semiGras,
    fontSize: 13,
    color: couleurs.texte,
  },
  boutonAvis: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: arrondis.bouton,
    ...boutonPlein, // même aplat terre cuite que les autres boutons principaux
  },

  texteBoutonAvis: {
    fontFamily: polices.gras,
    fontSize: 15,
    ...texteSurBouton, // texte crème sur la terre cuite
  },
});
