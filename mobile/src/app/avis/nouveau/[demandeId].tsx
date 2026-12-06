// Écran « Laisser un avis » [F-CLI-08].
// Possible uniquement quand le rendez-vous avec le coach est passé (règle RG15) :
// un simple contact ou une demande acceptée ne suffisent pas.
// Contenu : rappel du coach, note de 1 à 5 étoiles, commentaire, bouton « Publier mon avis ».
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { ChampTexte } from '@/components/champ-texte';
import { Ecran } from '@/components/ecran';
import { EtatVide } from '@/components/etat-vide';
import { Icone } from '@/components/icone';
import { Texte } from '@/components/texte';
import { LIMITE_COMMENTAIRE, lireDemande, publierAvis, type DemandeClient, type EtapeDemande } from '@/data/demandes';
import { dateHeure } from '@/lib/format';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useChargement } from '@/lib/use-chargement';
import { arrondis, couleurs, espaces, polices, relief, zoneTactile } from '@/theme/theme';

// Les 5 notes possibles et le mot affiché sous les étoiles pour chacune.
const NOTES = [1, 2, 3, 4, 5] as const;
const LIBELLES_NOTE = ['', 'Décevant', 'Moyen', 'Bien', 'Très bien', 'Excellent'];

// Message affiché quand l'avis n'est pas (ou plus) possible, selon l'étape de la demande.
function raisonRefus(etape: EtapeDemande): { titre: string; message: string } {
  if (etape === 'terminee') {
    return { titre: 'Avis déjà publié', message: 'Tu as déjà laissé un avis pour ce rendez-vous. Merci !' };
  }
  if (etape === 'refusee' || etape === 'annulee') {
    return { titre: 'Pas d’avis possible', message: 'Cette demande n’a pas abouti à un rendez-vous.' };
  }
  // attente, rdvAFixer, rdvPrevu
  return {
    titre: 'Le rendez-vous n’a pas encore eu lieu',
    message: 'Tu pourras noter le coach une fois ton rendez-vous passé.',
  };
}

export default function NouvelAvis() {
  const { demandeId } = useLocalSearchParams<{ demandeId: string }>();
  const { session } = useSession();
  const idClient = session?.user.id ?? null;
  const { donnees: demande, chargement } = useChargement(() => lireDemande(demandeId, idClient));

  // Visiteur : un compte est nécessaire (sauf en mode démo).
  if (supabaseConfigure && !session) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Connecte-toi pour laisser un avis"
          message="Seuls les clients qui ont eu un rendez-vous avec le coach peuvent le noter."
          action={{ titre: 'Se connecter', onPress: () => router.push('/connexion') }}
        />
      </View>
    );
  }

  if (chargement) {
    return <ActivityIndicator color={couleurs.accentTexte} style={styles.roue} />;
  }

  if (!demande) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Demande introuvable"
          message="Cette demande n’existe pas ou ne t’appartient pas."
          action={{ titre: 'Mes demandes', onPress: () => router.dismissTo('/demandes') }}
        />
      </View>
    );
  }

  // Sécurité côté écran : on n'affiche le formulaire que si le rendez-vous est passé.
  // (La base de données fait la même vérification : c'est elle qui a le dernier mot.)
  if (demande.etape !== 'avisALaisser') {
    const { titre, message } = raisonRefus(demande.etape);
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre={titre}
          message={message}
          action={{ titre: 'Retour', onPress: () => router.back() }}
        />
      </View>
    );
  }

  // Prénom + initiale du nom, comme sur les autres avis (jamais le nom complet).
  // En mode démo, personne n'est connecté : l'avis est signé « Client démo ».
  const prenom = (session?.user.user_metadata?.prenom as string | undefined) ?? 'Client';
  const nom = (session?.user.user_metadata?.nom as string | undefined) ?? 'démo';
  const auteur = nom ? `${prenom} ${nom[0].toUpperCase()}.` : prenom;

  return <Formulaire demande={demande} auteur={auteur} />;
}

function Formulaire({ demande, auteur }: { demande: DemandeClient; auteur: string }) {
  const { coach } = demande;
  const [note, setNote] = useState(0); // 0 = pas encore choisie
  const [commentaire, setCommentaire] = useState('');
  const [tente, setTente] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [publie, setPublie] = useState(false);

  const publier = async () => {
    setTente(true);
    if (note === 0) return; // le message « Choisis une note » s'affiche
    setEnvoi(true);
    setErreurEnvoi(null);
    try {
      await publierAvis({ idDemande: demande.id, note, commentaire: commentaire.trim(), auteur });
      setPublie(true);
    } catch {
      setErreurEnvoi('La publication a échoué. Vérifie ta connexion internet puis réessaie.');
    } finally {
      setEnvoi(false);
    }
  };

  // Après la publication : remerciement et liens utiles.
  if (publie) {
    return (
      <Ecran
        enTete
        piedDePage={
          <View style={styles.boutons}>
            <Bouton titre="Retour à mes demandes" onPress={() => router.dismissTo('/demandes')} />
            <Bouton
              titre={`Voir la fiche de ${coach.prenom}`}
              style="discret"
              onPress={() => router.replace({ pathname: '/coach/[slug]', params: { slug: coach.slug } })}
            />
          </View>
        }>
        <Stack.Screen options={{ title: 'Avis publié', headerBackVisible: false }} />
        <View style={styles.confirmation}>
          <View style={styles.pastilleSucces}>
            <Icone nom="etoile" taille={32} couleur={couleurs.surAccent} />
          </View>
          <Texte variante="titre" style={styles.centre}>
            Merci pour ton avis
          </Texte>
          <Texte variante="secondaire" style={styles.centre}>
            {`Il est maintenant visible sur la fiche de ${coach.prenom}. Il aidera d’autres personnes à choisir leur coach.`}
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
          <Bouton titre="Publier mon avis" onPress={publier} chargement={envoi} />
        </View>
      }>
      {/* Rappel du rendez-vous noté. */}
      <View style={styles.rappel}>
        <View style={styles.avatar}>
          <Texte style={styles.initiales}>{`${coach.prenom[0]}${coach.nom[0] ?? ''}`}</Texte>
        </View>
        <View style={styles.rappelTexte}>
          <Texte variante="sousTitre">{`${coach.prenom} ${coach.nom}`}</Texte>
          <Texte variante="secondaire">
            {demande.dateRendezVous
              ? `${demande.discipline} · rendez-vous du ${dateHeure(demande.dateRendezVous)}`
              : demande.discipline}
          </Texte>
        </View>
      </View>

      {/* Étoiles : un appui sur la 4e donne la note 4. */}
      <View style={styles.blocNote}>
        <Texte variante="sousTitre" style={styles.centre}>
          {`Comment s’est passé ton rendez-vous avec ${coach.prenom} ?`}
        </Texte>
        <View style={styles.etoiles} accessibilityRole="radiogroup">
          {NOTES.map((valeur) => (
            <Pressable
              key={valeur}
              onPress={() => setNote(valeur)}
              style={styles.etoile}
              accessibilityRole="radio"
              accessibilityState={{ checked: note === valeur }}
              accessibilityLabel={`${valeur} sur 5`}>
              <Icone
                nom="etoile"
                taille={36}
                // Étoiles remplies jusqu'à la note choisie, éteintes après.
                couleur={valeur <= note ? couleurs.accentTexte : couleurs.bordureForte}
              />
            </Pressable>
          ))}
        </View>
        {/* Sous les étoiles : le mot de la note, ou l'erreur si on a voulu publier sans note. */}
        <Texte
          variante={tente && note === 0 ? 'petit' : 'secondaire'}
          style={[styles.centre, tente && note === 0 ? styles.erreur : null]}>
          {note > 0 ? LIBELLES_NOTE[note] : tente ? 'Choisis une note de 1 à 5 étoiles.' : 'Touche une étoile pour noter'}
        </Texte>
      </View>

      <ChampTexte
        libelle="Ton commentaire (facultatif)"
        value={commentaire}
        onChangeText={setCommentaire}
        placeholder="Ce que tu as aimé, ce qui pourrait être amélioré…"
        maxLength={LIMITE_COMMENTAIRE}
        multiline
      />

      <Texte variante="legende">
        {`Ton avis sera publié avec ton prénom et l’initiale de ton nom (${auteur}). ${coach.prenom} pourra y répondre publiquement.`}
      </Texte>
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
  blocNote: {
    gap: espaces.m,
    paddingVertical: espaces.m,
  },
  etoiles: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: espaces.xs,
  },
  etoile: {
    // Zone tactile de 52 px : confortable pour viser une étoile au doigt.
    width: zoneTactile + 8,
    height: zoneTactile + 8,
    alignItems: 'center',
    justifyContent: 'center',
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
