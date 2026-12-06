// Fiche (vitrine) d'un coach [F-CLI-04] — maquette « Coach ».
// L'adresse contient le slug du coach : /coach/lea-martin.
// Structure : visuel en haut, panneau d'infos avec 4 onglets, pied fixe avec le prix et "Contacter".
import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton } from '@/components/bouton';
import { EtatVide } from '@/components/etat-vide';
import { Icone, type NomIcone } from '@/components/icone';
import { Texte } from '@/components/texte';
import { lireCoach, noteMoyenne } from '@/data/coachs';
import type { Coach } from '@/data/demo';
import { basculerFavori, useIdsFavoris } from '@/data/favoris';
import { duree, note, prix } from '@/lib/format';
import { useSession } from '@/lib/session';
import { supabaseConfigure } from '@/lib/supabase';
import { useChargement } from '@/lib/use-chargement';
import { arrondis, couleurs, espaces, polices, relief, tailles, zoneTactile } from '@/theme/theme';

const ONGLETS = ['Profil', 'Parcours', 'Formules', 'Avis'] as const;
type Onglet = (typeof ONGLETS)[number];

export default function FicheCoach() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { donnees: coach, chargement } = useChargement(() => lireCoach(slug));
  const insets = useSafeAreaInsets();

  // Retour : à l'écran précédent, ou à l'accueil si la fiche a été ouverte par un lien partagé.
  const retour = () => (router.canGoBack() ? router.back() : router.replace('/accueil'));

  if (chargement) {
    return (
      <View style={[styles.fond, styles.centre]}>
        <ActivityIndicator color={couleurs.accentTexte} />
      </View>
    );
  }

  if (!coach) {
    return (
      <View style={[styles.fond, { paddingTop: insets.top + espaces.xxl, paddingHorizontal: espaces.xl }]}>
        <EtatVide
          titre="Coach introuvable"
          message="Cette vitrine n’existe pas ou n’est plus publiée."
          action={{ titre: 'Retour', onPress: retour }}
        />
      </View>
    );
  }

  return <Vitrine coach={coach} retour={retour} />;
}

// La vitrine elle-même, affichée une fois le coach chargé.
function Vitrine({ coach, retour }: { coach: Coach; retour: () => void }) {
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const [onglet, setOnglet] = useState<Onglet>('Profil');
  // Le cœur est plein si le coach est dans la liste des favoris (partagée avec l'onglet Favoris).
  const favori = useIdsFavoris().includes(coach.id);

  // TODO Supabase : enregistrer une consultation à l'ouverture (RG20, statistiques du coach).

  // La formule la moins chère, affichée dans le pied de page.
  const formuleMini = coach.formules.reduce<Coach['formules'][number] | null>(
    (mini, formule) => (mini === null || formule.prix < mini.prix ? formule : mini),
    null,
  );
  // Le diplôme vérifié mis en avant dans les puces (ex. "BPJEPS vérifié").
  const diplome = coach.formations.find((formation) => formation.verifiee);

  // Les actions qui demandent un compte renvoient d'abord vers la connexion (mode visiteur).
  // (En mode démo, sans Supabase, personne n'est connecté : on laisse quand même tester.)
  const basculer = () => {
    if (supabaseConfigure && !session) {
      router.push('/connexion');
      return;
    }
    // La liste partagée se met à jour tout de suite ; en cas d'échec, elle revient d'elle-même.
    basculerFavori(session?.user.id ?? null, coach.id).catch(() => {});
  };

  const partager = () => {
    // Ouvre la feuille de partage du téléphone (Messages, WhatsApp…).
    Share.share({
      message: `${coach.prenom} ${coach.nom} sur FitMatch : https://fitmatch.fr/coach/${coach.slug}`,
    });
  };

  const contacter = () => {
    // Même règle que pour les favoris : en mode démo (sans Supabase), on laisse écrire au coach
    // pour que la démo fonctionne de bout en bout ; la page de demande l'accepte aussi.
    if (supabaseConfigure && !session) {
      router.push('/connexion');
      return;
    }
    router.push({ pathname: '/demande/nouvelle/[coachId]', params: { coachId: coach.id } });
  };

  return (
    <View style={styles.fond}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        // Le haut de la fiche commence sous l'encoche (insets.top).
        contentContainerStyle={[styles.defilement, { paddingTop: insets.top + espaces.s }]}>
        {/* ---------- Boutons du haut : retour, favori, partage ---------- */}
        <View style={styles.barreHaut}>
          <BoutonRond icone="retour" libelle="Retour" onPress={retour} />
          <View style={styles.espaceur} />
          <BoutonRond
            icone={favori ? 'favoriPlein' : 'favori'}
            libelle={favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            onPress={basculer}
            actif={favori}
          />
          <BoutonRond icone="partager" libelle="Partager" onPress={partager} />
        </View>

        {/* ---------- Infos du coach ---------- */}
        <View style={styles.panneau}>
          {/* Identité : carré noir des initiales (en attendant la photo) à côté du nom. */}
          <View style={styles.identite}>
            <View style={styles.avatar}>
              <Texte style={styles.grandesInitiales}>{`${coach.prenom[0]}${coach.nom[0]}`}</Texte>
            </View>
            <View style={styles.titre}>
              <Texte variante="grandTitre">{`${coach.prenom} ${coach.nom}`}</Texte>
              <Texte variante="secondaire">{`${coach.anneesExperience} ans d’expérience`}</Texte>
            </View>
          </View>

          <View style={styles.puces}>
            {coach.disciplines.map((discipline) => (
              <View key={discipline} style={styles.puce}>
                <Texte style={styles.textePuce}>{discipline}</Texte>
              </View>
            ))}
            {diplome ? (
              <View style={[styles.puce, styles.puceAccent]}>
                <Texte style={[styles.textePuce, styles.textePuceAccent]}>Diplôme vérifié</Texte>
              </View>
            ) : null}
            {coach.proVerifie ? (
              <View style={[styles.puce, styles.puceAccent]}>
                <Icone nom="verifie" taille={14} couleur={couleurs.accentTexte} />
                <Texte style={[styles.textePuce, styles.textePuceAccent]}>Pro vérifié</Texte>
              </View>
            ) : null}
          </View>

          <LigneInfo
            icone="position"
            titre={`${coach.ville}, jusqu’à ${coach.rayonKm} km`}
            detail={coach.lieux.join(' · ')}
          />

          {/* Onglets internes de la fiche (contrôle segmenté). */}
          <View style={styles.onglets} accessibilityRole="tablist">
            {ONGLETS.map((nom) => (
              <Pressable
                key={nom}
                onPress={() => setOnglet(nom)}
                style={[styles.onglet, nom === onglet ? styles.ongletActif : null]}
                accessibilityRole="tab"
                accessibilityState={{ selected: nom === onglet }}>
                <Texte style={[styles.texteOnglet, nom === onglet ? styles.texteOngletActif : null]}>{nom}</Texte>
              </Pressable>
            ))}
          </View>

          {/* Contenu de l'onglet choisi. */}
          {onglet === 'Profil' ? <OngletProfil coach={coach} /> : null}
          {onglet === 'Parcours' ? <OngletParcours coach={coach} /> : null}
          {onglet === 'Formules' ? <OngletFormules coach={coach} /> : null}
          {onglet === 'Avis' ? <OngletAvis coach={coach} /> : null}
        </View>
      </ScrollView>

      {/* ---------- Pied fixe : prix et contact ---------- */}
      <View style={[styles.pied, { paddingBottom: insets.bottom + espaces.l }]}>
        {formuleMini ? (
          <View>
            <Texte style={styles.prixPied}>{`dès ${prix(formuleMini.prix)}`}</Texte>
            <Texte variante="petit">{formuleMini.libelle}</Texte>
          </View>
        ) : (
          <Texte variante="petit">Tarifs sur demande</Texte>
        )}
        <View style={styles.boutonContacter}>
          <Bouton titre="Contacter" onPress={contacter} />
        </View>
      </View>
    </View>
  );
}

// ---------- Petits composants de la fiche ----------
// Définis en dehors de Vitrine : un composant défini DANS un autre serait recréé
// à chaque affichage (règle rerender-no-inline-components).

function BoutonRond({
  icone,
  libelle,
  onPress,
  actif = false,
}: {
  icone: NomIcone;
  libelle: string;
  onPress: () => void;
  actif?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.boutonRond} accessibilityRole="button" accessibilityLabel={libelle}>
      <Icone nom={icone} taille={20} couleur={actif ? couleurs.accentTexte : couleurs.texte} />
    </Pressable>
  );
}

function LigneInfo({ icone, titre, detail }: { icone: NomIcone; titre: string; detail: string }) {
  return (
    <View style={styles.ligneInfo}>
      <View style={styles.iconeInfo}>
        <Icone nom={icone} taille={20} />
      </View>
      <View style={styles.flex}>
        <Texte variante="corpsGras">{titre}</Texte>
        <Texte variante="petit">{detail}</Texte>
      </View>
    </View>
  );
}

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Texte variante="sousTitre">{titre}</Texte>
      {children}
    </View>
  );
}

function ListePuces({ elements }: { elements: string[] }) {
  return (
    <View style={styles.puces}>
      {elements.map((element) => (
        <View key={element} style={styles.puce}>
          <Texte style={styles.textePuce}>{element}</Texte>
        </View>
      ))}
    </View>
  );
}

function OngletProfil({ coach }: { coach: Coach }) {
  return (
    <>
      <Texte style={styles.paragraphe}>{coach.presentation}</Texte>
      <Section titre="Accompagne">
        <ListePuces elements={coach.publics} />
      </Section>
      <Section titre="Lieux">
        <ListePuces elements={coach.lieux} />
      </Section>
    </>
  );
}

function OngletParcours({ coach }: { coach: Coach }) {
  return (
    <>
      <Section titre="Formations et diplômes">
        {coach.formations.map((formation) => (
          <View key={formation.intitule} style={styles.element}>
            <View style={styles.flex}>
              <Texte variante="corpsGras">{formation.intitule}</Texte>
              <Texte variante="petit">{`${formation.organisme} · ${formation.annee}`}</Texte>
            </View>
            {/* On affiche honnêtement ce qui a été vérifié par FitMatch, et ce qui ne l'est pas. */}
            {formation.verifiee ? (
              <View style={[styles.puce, styles.puceAccent]}>
                <Icone nom="verifie" taille={14} couleur={couleurs.accentTexte} />
                <Texte style={[styles.textePuce, styles.textePuceAccent]}>Vérifié</Texte>
              </View>
            ) : (
              <Texte variante="legende">Non vérifié</Texte>
            )}
          </View>
        ))}
      </Section>
      <Section titre="Expériences">
        {coach.experiences.map((experience) => (
          <View key={`${experience.poste}-${experience.debut}`} style={styles.element}>
            <View style={styles.flex}>
              <Texte variante="corpsGras">{experience.poste}</Texte>
              <Texte variante="petit">{experience.structure}</Texte>
            </View>
            <Texte variante="legende">
              {experience.fin === null ? `Depuis ${experience.debut}` : `${experience.debut} – ${experience.fin}`}
            </Texte>
          </View>
        ))}
      </Section>
    </>
  );
}

function OngletFormules({ coach }: { coach: Coach }) {
  return (
    <View style={styles.section}>
      {coach.formules.map((formule) => (
        <View key={formule.libelle} style={styles.element}>
          <View style={styles.flex}>
            <Texte variante="corpsGras">{formule.libelle}</Texte>
            <Texte variante="petit">
              {formule.nbSeances > 1
                ? `${formule.nbSeances} séances de ${duree(formule.dureeMinutes)} · ${prix(formule.prix / formule.nbSeances)} la séance`
                : `1 séance de ${duree(formule.dureeMinutes)}`}
            </Texte>
          </View>
          <Texte variante="corpsGras">{prix(formule.prix)}</Texte>
        </View>
      ))}
    </View>
  );
}

function OngletAvis({ coach }: { coach: Coach }) {
  const moyenne = noteMoyenne(coach);
  if (moyenne === null) {
    return (
      <Texte variante="secondaire" style={styles.paragraphe}>
        Pas encore d’avis. Les avis sont laissés uniquement par des clients dont la demande a été acceptée.
      </Texte>
    );
  }
  return (
    <View style={styles.section}>
      <View style={styles.resumeAvis}>
        <Icone nom="etoile" taille={22} couleur={couleurs.accentTexte} />
        <Texte style={styles.grandeNote}>{note(moyenne)}</Texte>
        <Texte variante="secondaire">{`sur 5 · ${coach.avis.length} avis`}</Texte>
      </View>
      {coach.avis.map((avis) => (
        <View key={`${avis.auteur}-${avis.date}`} style={styles.avis}>
          <View style={styles.ligneAvis}>
            <Texte variante="corpsGras">{avis.auteur}</Texte>
            <Texte variante="legende">{`${avis.note}/5`}</Texte>
          </View>
          <Texte style={styles.paragraphe}>{avis.commentaire}</Texte>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  centre: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  defilement: {
    paddingBottom: 140, // laisse la place au pied fixe pour voir la fin du contenu
  },
  identite: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.l,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 26,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.avatar, // carré noir des initiales
  },

  grandesInitiales: {
    fontFamily: polices.titreMoyen,
    fontSize: 30,
    color: couleurs.texteSurAvatar, // initiales crème sur le carré vert sauge
  },

  panneau: {
    paddingHorizontal: espaces.xl,
    paddingTop: espaces.l,
    gap: espaces.l,
  },

  puces: {
    flexDirection: 'row',
    flexWrap: 'wrap', // les puces passent à la ligne si elles ne tiennent pas
    gap: espaces.s,
  },
  puce: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.xs,
    paddingHorizontal: espaces.m,
    paddingVertical: 5,
    borderRadius: arrondis.bouton,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  puceAccent: {
    backgroundColor: couleurs.succesFond, // badges « vérifié » : fond sauge pâle
  },
  textePuce: {
    fontFamily: polices.semiGras,
    fontSize: tailles.legende,
    color: couleurs.texte,
  },
  textePuceAccent: {
    color: couleurs.succes, // vert sauge foncé sur le fond sauge pâle
  },
  titre: {
    flex: 1, // le nom prend la place à droite de l'avatar et passe à la ligne si besoin
    gap: espaces.xs,
  },

  ligneInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    paddingRight: espaces.l,
    borderRadius: arrondis.carte,
    ...relief, // surface en relief (ombre douce + reflet)
    backgroundColor: couleurs.verreLeger,
  },
  iconeInfo: {
    width: zoneTactile,
    height: zoneTactile,
    borderRadius: zoneTactile / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.verreFort,
  },
  onglets: {
    flexDirection: 'row',
    gap: 2,
    padding: 4,
    borderRadius: arrondis.bouton,
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  onglet: {
    flex: 1, // les 4 onglets se partagent la largeur à parts égales
    height: 40,
    borderRadius: arrondis.bouton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ongletActif: {
    backgroundColor: couleurs.verreFort,
    boxShadow: `0 2px 8px ${couleurs.ombre}`, // l'onglet actif ressort comme une pastille de verre
  },
  texteOnglet: {
    fontFamily: polices.moyen,
    fontSize: tailles.petit,
    color: couleurs.texteSecondaire,
  },
  texteOngletActif: {
    fontFamily: polices.semiGras,
    color: couleurs.texte,
  },
  paragraphe: {
    fontFamily: polices.normal,
    fontSize: 15,
    lineHeight: 22,
    color: couleurs.texteSecondaire,
  },
  section: {
    gap: espaces.m,
  },
  element: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    padding: 14,
    borderRadius: arrondis.carte,
    borderCurve: 'continuous',
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  resumeAvis: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.s,
  },
  grandeNote: {
    fontFamily: polices.gras,
    fontSize: 28,
    color: couleurs.texte,
  },
  avis: {
    gap: espaces.xs,
    paddingVertical: espaces.m,
    borderTopWidth: 1,
    borderTopColor: couleurs.bordure,
  },
  ligneAvis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  barreHaut: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: espaces.xl,
  },

  espaceur: {
    flex: 1,
  },
  boutonRond: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  pied: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaces.l,
    paddingHorizontal: espaces.xl,
    paddingTop: espaces.l,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: couleurs.bordure,
    backgroundColor: couleurs.fondPied,
  },
  prixPied: {
    fontFamily: polices.semiGras,
    fontSize: tailles.titre,
    color: couleurs.texte,
  },
  boutonContacter: {
    minWidth: 150,
  },
});
