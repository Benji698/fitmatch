// Écran « Détail d'une demande » (côté client) [F-CLI-06, F-CLI-08].
// Toujours affichés : le coach, le suivi en étapes, et ce que le client a envoyé.
// Selon l'étape : bouton Annuler, coordonnées du coach, date du rendez-vous, bouton d'avis, avis publié…
import * as Clipboard from 'expo-clipboard';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Carte } from '@/components/carte';
import { Ecran } from '@/components/ecran';
import { EtatVide } from '@/components/etat-vide';
import { Icone, type NomIcone } from '@/components/icone';
import { Texte } from '@/components/texte';
import { annulerDemande, lireCoordonnees, lireDemande, type DemandeClient, type EtapeDemande } from '@/data/demandes';
import { dateCourte, dateHeure, telephone } from '@/lib/format';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useChargement } from '@/lib/use-chargement';
import { arrondis, boutonPlein, couleurs, creux, espaces, polices, relief, texteSurBouton, zoneTactile } from '@/theme/theme';

export default function DetailDemande() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useSession();
  const idClient = session?.user.id ?? null;
  const { donnees: demande, chargement, erreur, recharger } = useChargement(() => lireDemande(id, idClient));

  if (supabaseConfigure && !session) {
    return (
      <View style={styles.centrePage}>
        <EtatVide
          titre="Connecte-toi pour voir ta demande"
          message="Tes demandes sont liées à ton compte."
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
          message="Cette demande n’existe pas ou ne t’appartient pas."
          action={{ titre: 'Mes demandes', onPress: () => router.dismissTo('/demandes') }}
        />
      </View>
    );
  }

  // "key" : si la demande change (après une annulation), le contenu repart de zéro.
  return <Contenu key={`${demande.id}-${demande.statut}`} demande={demande} onChange={recharger} />;
}

// ---------- Contenu de l'écran ----------

// Étapes qui ont un bouton en bas de l'écran (voir le composant Actions).
const ETAPES_AVEC_ACTION: EtapeDemande[] = ['attente', 'avisALaisser', 'refusee', 'annulee'];

function Contenu({ demande, onChange }: { demande: DemandeClient; onChange: () => void }) {
  const { coach, etape } = demande;

  return (
    // Le pied de page fixe n'existe que s'il y a un bouton à y mettre (sinon, bande vide en bas).
    <Ecran enTete piedDePage={ETAPES_AVEC_ACTION.includes(etape) ? <Actions demande={demande} onChange={onChange} /> : undefined}>
      {/* Le coach : un appui ouvre sa fiche. */}
      <Pressable
        onPress={() => router.push({ pathname: '/coach/[slug]', params: { slug: coach.slug } })}
        style={({ pressed }) => [styles.coach, pressed ? styles.appuye : null]}
        accessibilityRole="link"
        accessibilityLabel={`Voir la fiche de ${coach.prenom} ${coach.nom}`}>
        <View style={styles.avatar}>
          <Texte style={styles.initiales}>{`${coach.prenom[0]}${coach.nom[0] ?? ''}`}</Texte>
        </View>
        <View style={styles.flex}>
          <Texte variante="sousTitre">{`${coach.prenom} ${coach.nom}`}</Texte>
          <Texte variante="secondaire">{demande.discipline}</Texte>
        </View>
        <Icone nom="suivant" couleur={couleurs.texteDiscret} />
      </Pressable>

      <Suivi demande={demande} />

      {/* Rendez-vous prévu : mis en avant, c'est l'info la plus utile à ce moment-là. */}
      {etape === 'rdvPrevu' && demande.dateRendezVous ? (
        <Carte>
          <Texte variante="petit">Ton rendez-vous</Texte>
          <Texte variante="sousTitre">{dateHeure(demande.dateRendezVous)}</Texte>
        </Carte>
      ) : null}

      {etape === 'rdvAFixer' ? (
        <Carte>
          <Texte variante="corpsGras">{`${coach.prenom} a accepté ta demande`}</Texte>
          <Texte variante="secondaire">
            {`Contacte ${coach.prenom} pour convenir d’une date. Une fois le rendez-vous fixé, il apparaîtra ici.`}
          </Texte>
        </Carte>
      ) : null}

      {/* Coordonnées : seulement quand la demande est acceptée (avant comme après le rendez-vous). */}
      {demande.statut === 'acceptee' && etape !== 'terminee' ? <Coordonnees demande={demande} /> : null}

      {/* L'avis publié, tel qu'il apparaît sur la fiche du coach. */}
      {demande.monAvis ? (
        <Carte>
          <Texte variante="petit">Ton avis</Texte>
          <View style={styles.etoiles}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Icone
                key={n}
                nom="etoile"
                taille={18}
                couleur={n <= demande.monAvis!.note ? couleurs.accentTexte : couleurs.bordureForte}
              />
            ))}
          </View>
          {demande.monAvis.commentaire ? <Texte>{demande.monAvis.commentaire}</Texte> : null}
        </Carte>
      ) : null}

      {/* Ce que le client a envoyé (lecture seule : une demande ne se modifie plus). */}
      <View style={styles.section}>
        <Texte variante="sousTitre">Ta demande</Texte>
        {demande.objectif ? <Ligne libelle="Objectif" valeur={demande.objectif} /> : null}
        <Ligne libelle="Message" valeur={demande.message} />
        {demande.disponibilites ? <Ligne libelle="Disponibilités" valeur={demande.disponibilites} /> : null}
      </View>
    </Ecran>
  );
}

// ---------- Suivi en étapes ----------

type EtapeSuivi = { libelle: string; detail: string | null; faite: boolean; echec?: boolean };

// Construit la liste des étapes affichées, cochées ou non selon l'avancement.
function etapesSuivi(demande: DemandeClient): EtapeSuivi[] {
  const envoyee: EtapeSuivi = { libelle: 'Demande envoyée', detail: `le ${dateCourte(demande.dateEnvoi)}`, faite: true };

  // Refusée ou annulée : le suivi s'arrête là.
  if (demande.statut === 'refusee') {
    return [envoyee, { libelle: 'Refusée par le coach', detail: null, faite: true, echec: true }];
  }
  if (demande.statut === 'annulee') {
    return [envoyee, { libelle: 'Annulée', detail: null, faite: true, echec: true }];
  }

  const acceptee = demande.statut === 'acceptee';
  const rdvPasse = demande.etape === 'avisALaisser' || demande.etape === 'terminee';
  return [
    envoyee,
    { libelle: acceptee ? 'Acceptée' : 'En attente de réponse', detail: null, faite: acceptee },
    {
      libelle: rdvPasse ? 'Rendez-vous passé' : 'Rendez-vous',
      detail: demande.dateRendezVous ? dateHeure(demande.dateRendezVous) : acceptee ? 'à fixer avec le coach' : null,
      faite: rdvPasse,
    },
    { libelle: 'Avis', detail: demande.avisLaisse ? 'publié' : null, faite: demande.avisLaisse },
  ];
}

function Suivi({ demande }: { demande: DemandeClient }) {
  const etapes = etapesSuivi(demande);
  return (
    // gap 0 : les traits entre les pastilles doivent se toucher pour former une ligne continue.
    <Carte style={styles.suivi}>
      {etapes.map((etape, index) => {
        const icone: NomIcone = etape.echec ? 'fermer' : 'valider';
        return (
          <View key={etape.libelle} style={styles.etape}>
            {/* Colonne de gauche : pastille + trait vers l'étape suivante. */}
            <View style={styles.colonnePastille}>
              <View
                style={[
                  styles.pastille,
                  etape.faite ? (etape.echec ? styles.pastilleEchec : styles.pastilleFaite) : styles.pastilleAVenir,
                ]}>
                {etape.faite ? <Icone nom={icone} taille={14} couleur={couleurs.surAccent} /> : null}
              </View>
              {index < etapes.length - 1 ? <View style={styles.trait} /> : null}
            </View>
            <View style={styles.texteEtape}>
              <Texte variante={etape.faite ? 'corpsGras' : 'secondaire'}>{etape.libelle}</Texte>
              {etape.detail ? <Texte variante="petit">{etape.detail}</Texte> : null}
            </View>
          </View>
        );
      })}
    </Carte>
  );
}

// ---------- Coordonnées du coach ----------

function Coordonnees({ demande }: { demande: DemandeClient }) {
  const { donnees: coordonnees, chargement } = useChargement(() => lireCoordonnees(demande));

  if (chargement) return <ActivityIndicator color={couleurs.accentTexte} />;
  if (!coordonnees) return null;

  return (
    <View style={styles.section}>
      <Texte variante="sousTitre">{`Contacter ${demande.coach.prenom}`}</Texte>
      {/* Un appui sur une bulle propose deux choix : copier, ou appeler / écrire. */}
      {coordonnees.telephone ? (
        <BoutonContact
          icone="telephone"
          libelle={telephone(coordonnees.telephone)}
          valeur={coordonnees.telephone}
          action="Appeler"
          // Linking ouvre l'application Téléphone avec le numéro déjà composé.
          ouvrir={() => Linking.openURL(`tel:${coordonnees.telephone}`)}
        />
      ) : null}
      <BoutonContact
        icone="email"
        libelle={coordonnees.email}
        valeur={coordonnees.email}
        action="Écrire"
        // mailto: ouvre l'application Mail du téléphone, avec l'adresse déjà remplie.
        ouvrir={() => Linking.openURL(`mailto:${coordonnees.email}`)}
      />
    </View>
  );
}

type PropsContact = {
  icone: NomIcone;
  libelle: string; // texte affiché (numéro mis en forme)
  valeur: string; // texte copié (numéro brut, ou e-mail)
  action: string; // "Appeler" ou "Écrire"
  ouvrir: () => void;
};

// Bulle de contact : un appui la déplie et montre deux boutons, « Copier » et « Appeler » (ou « Écrire »).
function BoutonContact({ icone, libelle, valeur, action, ouvrir }: PropsContact) {
  const [ouvert, setOuvert] = useState(false);
  const [copie, setCopie] = useState(false);

  const copier = async () => {
    await Clipboard.setStringAsync(valeur);
    // "Copié" s'affiche un court instant pour confirmer, puis la bulle se referme.
    setCopie(true);
    setTimeout(() => {
      setCopie(false);
      setOuvert(false);
    }, 1500);
  };

  return (
    <View style={[styles.contact, ouvert ? styles.contactOuvert : null]}>
      <Pressable
        onPress={() => setOuvert(!ouvert)}
        style={({ pressed }) => [styles.ligneContact, pressed ? styles.appuye : null]}
        accessibilityRole="button"
        accessibilityState={{ expanded: ouvert }}
        accessibilityHint="Affiche les choix copier et contacter">
        <Icone nom={icone} couleur={couleurs.accentTexte} />
        <Texte style={styles.flex}>{libelle}</Texte>
      </Pressable>

      {ouvert ? (
        <View style={styles.choix}>
          <Pressable
            onPress={copier}
            style={({ pressed }) => [styles.boutonChoix, pressed ? styles.appuye : null]}
            accessibilityRole="button">
            <Icone nom={copie ? 'valider' : 'copier'} taille={18} />
            <Texte style={styles.texteChoix}>{copie ? 'Copié' : 'Copier'}</Texte>
          </Pressable>
          <Pressable
            onPress={() => {
              setOuvert(false);
              ouvrir();
            }}
            style={({ pressed }) => [styles.boutonChoix, styles.boutonChoixPrincipal, pressed ? styles.appuye : null]}
            accessibilityRole="button">
            <Icone nom={icone} taille={18} couleur={texteSurBouton.color} />
            <Texte style={[styles.texteChoix, styles.texteChoixPrincipal]}>{action}</Texte>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

// Une ligne « libellé : valeur » de la demande envoyée.
function Ligne({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <View style={styles.ligne}>
      <Texte variante="petit">{libelle}</Texte>
      <Texte>{valeur}</Texte>
    </View>
  );
}

// ---------- Bouton(s) du bas, selon l'étape ----------

function Actions({ demande, onChange }: { demande: DemandeClient; onChange: () => void }) {
  // Annulation en deux appuis : le premier demande confirmation (Alert ne marche pas sur le web).
  const [confirmer, setConfirmer] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const annuler = async () => {
    setEnvoi(true);
    setErreur(null);
    try {
      await annulerDemande(demande.id);
      onChange(); // recharge la demande : elle s'affiche maintenant « Annulée »
    } catch {
      setErreur('L’annulation a échoué. Réessaie dans un instant.');
      setEnvoi(false);
    }
  };

  switch (demande.etape) {
    case 'attente':
      return confirmer ? (
        <View style={styles.boutons}>
          <Texte variante="secondaire" style={styles.centre}>
            {`Annuler ta demande à ${demande.coach.prenom} ? Tu ne pourras pas revenir en arrière.`}
          </Texte>
          {erreur ? <Texte style={styles.erreur}>{erreur}</Texte> : null}
          <Bouton titre="Oui, annuler la demande" onPress={annuler} chargement={envoi} />
          <Bouton titre="Garder ma demande" style="discret" onPress={() => setConfirmer(false)} />
        </View>
      ) : (
        <Bouton titre="Annuler la demande" style="secondaire" onPress={() => setConfirmer(true)} />
      );
    case 'avisALaisser':
      return (
        <Bouton
          titre={`Laisser un avis à ${demande.coach.prenom}`}
          onPress={() => router.push({ pathname: '/avis/nouveau/[demandeId]', params: { demandeId: demande.id } })}
        />
      );
    case 'refusee':
    case 'annulee':
      return <Bouton titre="Trouver un autre coach" onPress={() => router.navigate('/explorer')} />;
    default:
      // Rendez-vous à fixer, prévu, ou avis déjà publié : pas d'action en bas.
      return null;
  }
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
  appuye: {
    opacity: 0.85,
  },
  coach: {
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
  suivi: {
    gap: 0,
  },
  etape: {
    flexDirection: 'row',
    gap: espaces.m,
  },
  colonnePastille: {
    alignItems: 'center',
    width: 24,
  },
  pastille: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pastilleFaite: {
    backgroundColor: couleurs.accent,
  },
  pastilleEchec: {
    backgroundColor: couleurs.texteDiscret,
  },
  pastilleAVenir: {
    ...creux, // rond ou case vide : creusé dans le fond
  },
  trait: {
    flex: 1,
    width: 2,
    minHeight: 16,
    marginVertical: 2,
    backgroundColor: couleurs.bordureForte,
  },
  texteEtape: {
    flex: 1,
    paddingBottom: espaces.m,
    gap: 2,
  },
  etoiles: {
    flexDirection: 'row',
    gap: 2,
  },
  section: {
    gap: espaces.s,
  },
  ligne: {
    gap: 2,
    paddingVertical: espaces.s,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.bordure,
  },
  contact: {
    borderRadius: arrondis.champ,
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  contactOuvert: {
    borderWidth: 1.5,
    borderColor: couleurs.accentTexte, // la bulle dépliée ressort en vert
  },
  ligneContact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    minHeight: zoneTactile + 8,
    paddingHorizontal: espaces.l,
  },
  choix: {
    flexDirection: 'row',
    gap: espaces.s,
    paddingHorizontal: espaces.m,
    paddingBottom: espaces.m,
  },
  boutonChoix: {
    flex: 1, // les deux boutons se partagent la largeur
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaces.s,
    minHeight: zoneTactile,
    borderRadius: arrondis.bouton,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  boutonChoixPrincipal: {
    ...boutonPlein, // même aplat terre cuite que les autres boutons principaux
  },
  texteChoix: {
    fontFamily: polices.semiGras,
    fontSize: 15,
  },
  texteChoixPrincipal: {
    ...texteSurBouton, // texte crème sur la terre cuite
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
