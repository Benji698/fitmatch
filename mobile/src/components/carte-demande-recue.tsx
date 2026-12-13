// Carte d'une demande REÇUE, dans l'onglet Demandes de l'espace coach.
// En haut : initiales et prénom du client, discipline et date. En dessous : l'objectif et le statut.
// Même allure que la carte côté client (carte-demande.tsx) pour garder une app cohérente.
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Texte } from '@/components/texte';
import type { StatutDemande } from '@/data/demandes';
import type { DemandeRecue } from '@/data/demandes-recues';
import { dateCourte } from '@/lib/format';
import { arrondis, couleurs, espaces, polices, relief } from '@/theme/theme';

// Texte du badge, vu du côté du coach.
export function libelleStatutRecu(statut: StatutDemande): string {
  switch (statut) {
    case 'envoyee':
      return 'Nouvelle · à traiter';
    case 'acceptee':
      return 'Acceptée';
    case 'refusee':
      return 'Refusée';
    case 'annulee':
      return 'Annulée par le client';
  }
}

// Nom affiché du client : « Camille D. », ou « Toi » pour le visiteur de la démo.
export function nomClient(demande: DemandeRecue): string {
  const { prenom, initiale } = demande.client;
  return initiale ? `${prenom} ${initiale}.` : prenom;
}

// Couleurs du badge : terre cuite claire pour ce qui attend le coach, vert pour accepté, neutre sinon.
function styleStatut(statut: StatutDemande) {
  if (statut === 'envoyee') return styles.badgeAccent;
  if (statut === 'acceptee') return styles.badgeSucces;
  return styles.badgeNeutre;
}

export const CarteDemandeRecue = memo(function CarteDemandeRecue({ demande }: { demande: DemandeRecue }) {
  const aTraiter = demande.statut === 'envoyee';
  const nom = nomClient(demande);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/pro/demande/[id]', params: { id: demande.id } })}
      style={({ pressed }) => [styles.carte, aTraiter ? styles.carteATraiter : null, pressed ? styles.appuyee : null]}
      accessibilityRole="link"
      accessibilityLabel={`Demande de ${nom}, ${libelleStatutRecu(demande.statut)}`}>
      <View style={styles.haut}>
        <View style={styles.avatar}>
          <Texte style={styles.initiales}>{`${demande.client.prenom[0]}${demande.client.initiale}`}</Texte>
        </View>
        <View style={styles.infos}>
          <Texte variante="nom" numberOfLines={1}>{nom}</Texte>
          <Texte variante="secondaire" numberOfLines={1}>
            {demande.discipline ? `${demande.discipline} · reçue le ${dateCourte(demande.dateEnvoi)}` : `Reçue le ${dateCourte(demande.dateEnvoi)}`}
          </Texte>
        </View>
      </View>

      {/* L'objectif du client, sinon le début de son message : ce qui aide le coach à trier. */}
      <Texte numberOfLines={2}>{demande.objectif || demande.message}</Texte>

      <View style={[styles.badge, styleStatut(demande.statut)]}>
        <Texte style={styles.texteBadge}>{libelleStatutRecu(demande.statut)}</Texte>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  carte: {
    gap: espaces.m,
    padding: espaces.l,
    borderRadius: arrondis.carte,
    backgroundColor: couleurs.verre,
    ...relief,
  },
  carteATraiter: {
    borderWidth: 1.5,
    borderColor: couleurs.accentTexte, // la demande qui attend une réponse ressort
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
    backgroundColor: couleurs.avatar,
  },
  initiales: {
    fontFamily: polices.titreMoyen,
    fontSize: 17,
    color: couleurs.texteSurAvatar,
  },
  infos: {
    flex: 1,
    gap: 2,
  },
  badge: {
    alignSelf: 'flex-start',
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
});
