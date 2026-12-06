// Écran « Envoyer une demande » [F-CLI-05] : le client écrit au coach.
// En haut : un rappel du coach contacté. Puis : discipline, objectif, message, disponibilités.
// En bas (fixe) : le bouton « Envoyer ma demande ». Après l'envoi : un écran de confirmation.
// Un compte est obligatoire pour envoyer une demande (sauf en mode démo, sans Supabase).
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { ChampTexte } from '@/components/champ-texte';
import { Ecran } from '@/components/ecran';
import { EtatVide } from '@/components/etat-vide';
import { Icone } from '@/components/icone';
import { Puce } from '@/components/puce';
import { Texte } from '@/components/texte';
import { lireCoachParId } from '@/data/coachs';
import { envoyerDemande, LIMITES_DEMANDE } from '@/data/demandes';
import type { Coach } from '@/data/demo';
import { libelleObjectif, lireDernieresReponses } from '@/data/matching';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useChargement } from '@/lib/use-chargement';
import { arrondis, couleurs, espaces, polices, relief } from '@/theme/theme';

// Longueur minimale du message, pour éviter les demandes vides du type « salut ».
const MESSAGE_MIN = 20;

export default function NouvelleDemande() {
  const { coachId } = useLocalSearchParams<{ coachId: string }>();
  const { session } = useSession();
  const { donnees: coach, chargement } = useChargement(() => lireCoachParId(coachId));

  // Visiteur non connecté : on explique pourquoi il faut un compte.
  // (En mode démo, Supabase n'est pas branché : personne ne peut se connecter, donc on laisse passer.)
  if (supabaseConfigure && !session) {
    return (
      <View style={styles.centrePage}>
        <Stack.Screen options={{ title: 'Contacter' }} />
        <EtatVide
          titre="Connecte-toi pour écrire au coach"
          message="Un compte permet au coach de te répondre et de suivre ta demande."
          action={{ titre: 'Se connecter', onPress: () => router.push('/connexion') }}
        />
      </View>
    );
  }

  if (chargement) {
    return <ActivityIndicator color={couleurs.accentTexte} style={styles.roue} />;
  }

  if (!coach) {
    return (
      <View style={styles.centrePage}>
        <Stack.Screen options={{ title: 'Contacter' }} />
        <EtatVide
          titre="Coach introuvable"
          message="Ce coach n’existe plus ou sa vitrine n’est plus en ligne."
          action={{ titre: 'Retour à l’accueil', onPress: () => router.replace('/accueil') }}
        />
      </View>
    );
  }

  // Le formulaire est un composant à part : il ne s'affiche qu'une fois le coach chargé,
  // ce qui permet d'initialiser la discipline choisie avec sa discipline principale.
  return <Formulaire coach={coach} idClient={session?.user.id ?? null} />;
}

function Formulaire({ coach, idClient }: { coach: Coach; idClient: string | null }) {
  // Une variable d'état par champ du formulaire.
  const [discipline, setDiscipline] = useState(coach.disciplines[0] ?? '');
  // Si le client sort du matching, on pré-remplit l'objectif et les disponibilités avec ses réponses.
  // (Fonctions passées à useState : la lecture n'est faite qu'au premier affichage.)
  const [objectif, setObjectif] = useState(() => libelleObjectif(lireDernieresReponses()?.objectif ?? ''));
  const [message, setMessage] = useState('');
  const [disponibilites, setDisponibilites] = useState(() => lireDernieresReponses()?.disponibilites.join(', ') ?? '');

  // "tente" passe à true au premier appui sur Envoyer : on n'affiche les erreurs qu'à partir de là,
  // pour ne pas gronder l'utilisateur avant même qu'il ait commencé à écrire.
  const [tente, setTente] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [envoyee, setEnvoyee] = useState(false);

  // Erreur du message, calculée à chaque affichage (pas besoin d'état en plus).
  const longueurMessage = message.trim().length;
  const erreurMessage =
    longueurMessage === 0
      ? 'Écris un message au coach.'
      : longueurMessage < MESSAGE_MIN
        ? `Ton message doit faire au moins ${MESSAGE_MIN} caractères.`
        : null;

  const envoyer = async () => {
    setTente(true);
    if (erreurMessage) return; // le message d'erreur s'affiche sous le champ
    setEnvoi(true);
    setErreurEnvoi(null);
    try {
      await envoyerDemande({
        idCoach: coach.id,
        idClient,
        discipline,
        objectif: objectif.trim(),
        message: message.trim(),
        disponibilites: disponibilites.trim(),
      });
      setEnvoyee(true);
    } catch {
      setErreurEnvoi('L’envoi a échoué. Vérifie ta connexion internet puis réessaie.');
    } finally {
      setEnvoi(false);
    }
  };

  // Après l'envoi : confirmation, avec accès direct à la liste des demandes.
  if (envoyee) {
    return (
      <Ecran
        enTete
        piedDePage={
          <View style={styles.boutons}>
            {/* dismissTo : revient en arrière dans la pile jusqu'aux onglets, puis ouvre l'onglet Demandes. */}
            <Bouton titre="Voir mes demandes" onPress={() => router.dismissTo('/demandes')} />
            <Bouton titre="Retour à la fiche" style="discret" onPress={() => router.back()} />
          </View>
        }>
        <Stack.Screen options={{ title: 'Demande envoyée', headerBackVisible: false }} />
        <View style={styles.confirmation}>
          <View style={styles.pastilleSucces}>
            <Icone nom="valider" couleur={couleurs.surAccent} />
          </View>
          <Texte variante="titre" style={styles.centre}>
            Demande envoyée
          </Texte>
          <Texte variante="secondaire" style={styles.centre}>
            {`${coach.prenom} a bien reçu ton message. Tu retrouveras sa réponse dans l’onglet Demandes.`}
          </Texte>
        </View>
      </Ecran>
    );
  }

  return (
    <Ecran
      enTete
      piedDePage={
        <View style={styles.boutons}>
          {erreurEnvoi ? (
            <Texte variante="petit" style={styles.erreur}>
              {erreurEnvoi}
            </Texte>
          ) : null}
          <Bouton titre="Envoyer ma demande" onPress={envoyer} chargement={envoi} />
        </View>
      }>
      <Stack.Screen options={{ title: 'Contacter' }} />

      {/* Rappel du coach : on sait à qui on écrit. */}
      <View style={styles.rappel}>
        <View style={styles.avatar}>
          <Texte style={styles.initiales}>{`${coach.prenom[0]}${coach.nom[0]}`}</Texte>
        </View>
        <View style={styles.rappelTexte}>
          <Texte variante="sousTitre">{`${coach.prenom} ${coach.nom}`}</Texte>
          <Texte variante="secondaire">{`${coach.disciplines.join(', ')} · ${coach.ville}`}</Texte>
        </View>
      </View>

      {/* Discipline : seulement s'il y en a plusieurs, sinon le choix est évident. */}
      {coach.disciplines.length > 1 ? (
        <View style={styles.bloc}>
          <Texte variante="petit">Pour quelle discipline ?</Texte>
          <View style={styles.puces}>
            {coach.disciplines.map((nom) => (
              <Puce key={nom} libelle={nom} selectionnee={nom === discipline} onPress={() => setDiscipline(nom)} />
            ))}
          </View>
        </View>
      ) : null}

      <ChampTexte
        libelle="Ton objectif (facultatif)"
        value={objectif}
        onChangeText={setObjectif}
        placeholder="Ex. : reprendre le sport après une blessure"
        maxLength={LIMITES_DEMANDE.objectif}
        returnKeyType="next"
      />

      <ChampTexte
        libelle="Ton message"
        value={message}
        onChangeText={setMessage}
        placeholder="Présente-toi : ton niveau, tes attentes, ce que tu as déjà essayé…"
        maxLength={LIMITES_DEMANDE.message}
        multiline
        erreur={tente ? erreurMessage : null}
      />

      <ChampTexte
        libelle="Tes disponibilités (facultatif)"
        value={disponibilites}
        onChangeText={setDisponibilites}
        placeholder="Ex. : le soir en semaine, le samedi matin"
        maxLength={LIMITES_DEMANDE.disponibilites}
      />
    </Ecran>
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
  rappel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    padding: espaces.m,
    borderRadius: arrondis.carte,
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    // Même dégradé que la carte coach, en attendant les vraies photos.
    backgroundColor: couleurs.avatar, // carré noir des initiales
  },
  initiales: {
    fontFamily: polices.titreMoyen,
    fontSize: 20,
    color: couleurs.texteSurAvatar, // initiales crème sur le carré vert sauge
  },
  rappelTexte: {
    flex: 1,
    gap: 2,
  },
  bloc: {
    gap: espaces.s,
  },
  puces: {
    flexDirection: 'row',
    flexWrap: 'wrap', // les puces passent à la ligne si elles ne tiennent pas
    gap: espaces.s,
  },
  boutons: {
    gap: espaces.s,
  },
  erreur: {
    color: couleurs.erreur,
    textAlign: 'center',
  },
  confirmation: {
    alignItems: 'center',
    gap: espaces.m,
    paddingTop: espaces.xxl,
  },
  pastilleSucces: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.accent,
  },
  centre: {
    textAlign: 'center',
  },
});
