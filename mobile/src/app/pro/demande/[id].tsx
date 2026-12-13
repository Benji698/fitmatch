// Écran « Demande reçue » de l'espace coach [F-ESP-02] (ticket F-01).
// En haut : le client et le statut. Au milieu : ce que le client a écrit.
// En bas (fixe) : « Accepter » et « Refuser » tant que la demande attend une réponse.
// Règle de la base : le coach ne peut répondre qu'une fois, et seulement à une demande « envoyée ».
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Carte } from '@/components/carte';
import { libelleStatutRecu, nomClient } from '@/components/carte-demande-recue';
import { Ecran } from '@/components/ecran';
import { EtatVide } from '@/components/etat-vide';
import { Texte } from '@/components/texte';
import { lireDemandeRecue, repondreDemande, type DemandeRecue } from '@/data/demandes-recues';
import { dateCourte } from '@/lib/format';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useChargement } from '@/lib/use-chargement';
import { arrondis, couleurs, espaces, polices, relief } from '@/theme/theme';

export default function DetailDemandeRecue() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSession();
  const idCoach = session?.user.id ?? null;
  const { donnees: demande, chargement, erreur, recharger } = useChargement(() => lireDemandeRecue(id, idCoach));

  if (supabaseConfigure && !session) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Connecte-toi pour voir cette demande"
          message="Les demandes sont liées à ton compte coach."
          action={{ titre: 'Se connecter', onPress: () => router.push('/connexion') }}
        />
      </View>
    );
  }

  if (chargement && !demande) {
    return <ActivityIndicator color={couleurs.accentTexte} style={styles.roue} />;
  }

  if (erreur) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Impossible de charger la demande"
          message="Vérifie ta connexion internet puis réessaie."
          action={{ titre: 'Réessayer', onPress: recharger }}
        />
      </View>
    );
  }

  if (!demande) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Demande introuvable"
          message="Cette demande n’existe pas ou ne t’est pas adressée."
          action={{ titre: 'Mes demandes', onPress: () => router.dismissTo('/pro/demandes') }}
        />
      </View>
    );
  }

  // "key" : après une réponse, le contenu repart de zéro avec le nouveau statut.
  return <Contenu key={`${demande.id}-${demande.statut}`} demande={demande} onChange={recharger} />;
}

// ---------- Contenu de l'écran ----------

// Comment parler du client dans une phrase : son prénom, ou « Le client » pour le visiteur de la démo.
function sujetClient(demande: DemandeRecue): string {
  return demande.client.initiale ? demande.client.prenom : 'Le client';
}

function Contenu({ demande, onChange }: { demande: DemandeRecue; onChange: () => void }) {
  const nom = nomClient(demande);
  const qui = sujetClient(demande);

  return (
    <Ecran enTete piedDePage={demande.statut === 'envoyee' ? <Reponse demande={demande} onChange={onChange} /> : undefined}>
      {/* Le client et le statut de sa demande. */}
      <View style={styles.client}>
        <View style={styles.avatar}>
          <Texte style={styles.initiales}>{`${demande.client.prenom[0]}${demande.client.initiale}`}</Texte>
        </View>
        <View style={styles.flex}>
          <Texte variante="sousTitre">{nom}</Texte>
          <Texte variante="secondaire">
            {demande.discipline ? `${demande.discipline} · reçue le ${dateCourte(demande.dateEnvoi)}` : `Reçue le ${dateCourte(demande.dateEnvoi)}`}
          </Texte>
        </View>
      </View>

      <View style={[styles.badge, demande.statut === 'acceptee' ? styles.badgeSucces : demande.statut === 'envoyee' ? styles.badgeAccent : styles.badgeNeutre]}>
        <Texte style={styles.texteBadge}>{libelleStatutRecu(demande.statut)}</Texte>
      </View>

      {/* Ce qui se passe ensuite, selon la réponse. */}
      {demande.statut === 'acceptee' ? (
        <Carte>
          <Texte variante="corpsGras">Tu as accepté cette demande</Texte>
          <Texte variante="secondaire">
            {`${qui} voit maintenant tes coordonnées. Convenez ensemble de la date de la première séance.`}
          </Texte>
        </Carte>
      ) : null}
      {demande.statut === 'refusee' ? (
        <Carte>
          <Texte variante="corpsGras">Tu as refusé cette demande</Texte>
          <Texte variante="secondaire">{`${qui} est invité à chercher un autre coach.`}</Texte>
        </Carte>
      ) : null}
      {demande.statut === 'annulee' ? (
        <Carte>
          <Texte variante="corpsGras">{`${qui} a annulé sa demande`}</Texte>
          <Texte variante="secondaire">Tu n’as rien à faire.</Texte>
        </Carte>
      ) : null}

      {/* Ce que le client a écrit (lecture seule). */}
      <View style={styles.section}>
        <Texte variante="sousTitre">Sa demande</Texte>
        {demande.objectif ? <Ligne libelle="Objectif" valeur={demande.objectif} /> : null}
        <Ligne libelle="Message" valeur={demande.message} />
        {demande.disponibilites ? <Ligne libelle="Disponibilités" valeur={demande.disponibilites} /> : null}
      </View>
    </Ecran>
  );
}

// Une ligne « libellé : valeur ».
function Ligne({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <View style={styles.ligne}>
      <Texte variante="petit">{libelle}</Texte>
      <Texte>{valeur}</Texte>
    </View>
  );
}

// ---------- Boutons Accepter / Refuser ----------

function Reponse({ demande, onChange }: { demande: DemandeRecue; onChange: () => void }) {
  // Refus en deux appuis : le premier demande confirmation (Alert ne marche pas sur le web).
  const [confirmerRefus, setConfirmerRefus] = useState(false);
  // Quel bouton est en cours d'envoi : sert à afficher la roue sur le bon bouton
  // et à bloquer un double appui (critère : une seule réponse).
  const [envoi, setEnvoi] = useState<'acceptee' | 'refusee' | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const repondre = async (reponse: 'acceptee' | 'refusee') => {
    if (envoi) return; // déjà en cours
    setEnvoi(reponse);
    setErreur(null);
    try {
      await repondreDemande(demande.id, reponse);
      onChange(); // recharge : l'écran affiche maintenant le nouveau statut
    } catch {
      setErreur('La réponse n’a pas pu être envoyée. Réessaie dans un instant.');
      setEnvoi(null);
    }
  };

  if (confirmerRefus) {
    return (
      <View style={styles.boutons}>
        <Texte variante="secondaire" style={styles.centre}>
          {`Refuser la demande de ${demande.client.initiale ? demande.client.prenom : 'ce client'} ? Tu ne pourras pas revenir en arrière.`}
        </Texte>
        {erreur ? <Texte style={styles.erreur}>{erreur}</Texte> : null}
        <Bouton titre="Oui, refuser" onPress={() => repondre('refusee')} chargement={envoi === 'refusee'} />
        <Bouton titre="Revenir" style="discret" onPress={() => setConfirmerRefus(false)} />
      </View>
    );
  }

  return (
    <View style={styles.boutons}>
      {erreur ? <Texte style={styles.erreur}>{erreur}</Texte> : null}
      <Bouton titre="Accepter la demande" onPress={() => repondre('acceptee')} chargement={envoi === 'acceptee'} />
      <Bouton titre="Refuser" style="secondaire" onPress={() => setConfirmerRefus(true)} />
    </View>
  );
}

const styles = StyleSheet.create({
  centrePage: {
    flex: 1,
    justifyContent: 'center',
    padding: espaces.xl,
    backgroundColor: couleurs.fond,
  },
  roue: {
    marginTop: espaces.xxl,
  },
  flex: {
    flex: 1,
  },
  client: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    padding: espaces.m,
    borderRadius: arrondis.carte,
    backgroundColor: couleurs.verre,
    ...relief,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.avatar,
  },
  initiales: {
    fontFamily: polices.titreMoyen,
    fontSize: 20,
    color: couleurs.texteSurAvatar,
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
  section: {
    gap: espaces.m,
  },
  ligne: {
    gap: 2,
  },
  boutons: {
    gap: espaces.s,
  },
  centre: {
    textAlign: 'center',
  },
  erreur: {
    color: couleurs.erreur,
    textAlign: 'center',
  },
});
