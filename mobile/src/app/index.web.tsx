// Page d'accueil du SITE WEB (fitmatch…vercel.app/) : elle s'adresse aux coachs, ceux qui paient.
// Le « .web » du nom de fichier fait qu'Expo Router n'utilise ce fichier QUE sur le web.
// Sur iPhone et Android, c'est index.tsx (l'aiguillage vers l'app) qui reste utilisé.
// Le texte vient mot pour mot de docs/contenu.md (TP hackathon, jour 2).
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { Bouton } from '@/components/bouton';
import { FormulaireListeAttente } from '@/components/formulaire-liste-attente';
import { LIEN_PAIEMENT_STRIPE } from '@/data/abonnement';
import { Texte } from '@/components/texte';
import { EMAIL_CONTACT } from '@/data/liste-attente';
import { ADRESSE_SITE } from '@/data/site';
import { arrondis, couleurs, espaces, polices, relief } from '@/theme/theme';

// Les trois étapes de la section « Comment ça marche ».
const ETAPES = [
  'Tu crées ta vitrine : disciplines, parcours, diplômes, formules.',
  'Les clients répondent à 5 questions sur leur objectif, leur budget et leur lieu.',
  'Tu reçois les demandes des clients qui te correspondent.',
];

// Les questions fréquentes : la première répond au doute « pourquoi payer ? ».
const QUESTIONS = [
  {
    question: 'Pourquoi payer si j’ai déjà Instagram ?',
    reponse: 'Sur Instagram, on te trouve si on te connaît. Sur FitMatch, on te trouve parce qu’on cherche ce que tu fais.',
  },
  {
    question: 'Je suis kiné ou ostéo, je peux m’inscrire ?',
    reponse: 'Oui, pour tes activités non médicales : renforcement, pilates, préparation physique.',
  },
  {
    question: 'Quand l’app sort-elle ?',
    reponse: 'Les inscrits de la liste sont prévenus en premier.',
  },
];

// Ce que Google lit en premier : le titre de l'onglet, la description sous le lien,
// l'adresse officielle (canonical) et l'aperçu lors d'un partage (og:…).
// generateMetadata est appelée au moment de fabriquer le site : ces balises sont
// donc écrites directement dans le fichier HTML de la page.
// Mots-clés choisis au D1 (voir seo.md) : « trouver des clients coach sportif » et « coach sportif indépendant ».
// Titre : 57 caractères (60 max). Description : 153 caractères (entre 120 et 155).
const TITRE = 'Coach sportif indépendant : trouve des clients | FitMatch';
const DESCRIPTION =
  'Coach sportif indépendant ? Trouve des clients près de chez toi : FitMatch montre ta vitrine à ceux qui cherchent ton sport, à ton prix. 9,99 € par mois.';

export function generateMetadata(): Metadata {
  return {
    title: TITRE,
    description: DESCRIPTION,
    alternates: { canonical: `${ADRESSE_SITE}/` },
    openGraph: {
      title: TITRE,
      description: DESCRIPTION,
      url: `${ADRESSE_SITE}/`,
      siteName: 'FitMatch',
      locale: 'fr_FR',
      type: 'website',
    },
  };
}

export default function AccueilCoachs() {
  // Pour que les boutons « Rejoindre la liste » fassent défiler jusqu'au formulaire,
  // on garde une référence vers la zone de défilement et la position du formulaire.
  const defilement = useRef<ScrollViewInstance>(null);
  const positionFormulaire = useRef(0);

  const allerAuFormulaire = () => defilement.current?.scrollTo({ y: positionFormulaire.current, animated: true });
  const essayerApp = () => router.push('/bienvenue');
  const essayerMatching = () => router.push('/matching');
  // Ouvre la page de paiement Stripe dans le même onglet : après le paiement,
  // Stripe ramène le coach sur notre page /merci.
  const sAbonner = () => window.location.assign(LIEN_PAIEMENT_STRIPE);

  return (
    <>
      <ScrollView ref={defilement} style={styles.page} contentContainerStyle={styles.contenuPage}>
        {/* Toutes les sections ont la même largeur maximale : lisible sur grand écran. */}
        <View style={styles.colonne}>
          {/* En-tête : le nom à gauche, l'action à droite. Pas de menu : une seule page. */}
          <View style={styles.entete}>
            <Texte style={styles.marque}>FitMatch</Texte>
            <Pressable onPress={allerAuFormulaire} style={styles.boutonEntete} accessibilityRole="button">
              <Texte style={styles.texteBoutonEntete}>Rejoindre la liste</Texte>
            </Pressable>
          </View>

          {/* 1. Haut de page : la promesse et l'action. */}
          <Section>
            <Texte variante="grandTitre" accessibilityRole="header" style={styles.promesse}>
              Des clients près de chez toi, qui cherchent exactement ce que tu proposes.
            </Texte>
            <Texte variante="secondaire">
              Coach sportif indépendant ? FitMatch présente ta vitrine aux personnes qui cherchent un coach comme toi,
              près de chez elles et dans leur budget. 9,99 € par mois, 2 mois offerts au lancement.
            </Texte>
            <Bouton titre="Rejoindre la liste d’attente" onPress={allerAuFormulaire} />
            <Lien titre="Essayer l’app comme un client" onPress={essayerApp} />
          </Section>

          {/* 2. Le problème. */}
          <Section>
            <Texte variante="titre" accessibilityRole="header" niveauTitre={2}>
              Être un bon coach ne suffit pas à remplir ton planning
            </Texte>
            <Texte variante="secondaire">
              Publier sur Instagram, compter sur le bouche-à-oreille, attendre que ça prenne : en attendant, ce sont des
              créneaux vides.
            </Texte>
          </Section>

          {/* 3. La solution, en trois étapes numérotées. */}
          <Section>
            <Texte variante="titre" accessibilityRole="header" niveauTitre={2}>
              Trois étapes
            </Texte>
            {ETAPES.map((etape, index) => (
              <View key={etape} style={styles.etape}>
                <View style={styles.numero}>
                  <Texte style={styles.texteNumero}>{index + 1}</Texte>
                </View>
                <Texte variante="secondaire" style={styles.texteEtape}>
                  {etape}
                </Texte>
              </View>
            ))}
          </Section>

          {/* 4. La preuve : uniquement du vrai (le matching marche déjà), aucun avis inventé. */}
          <Section>
            <Texte variante="titre" accessibilityRole="header" niveauTitre={2}>
              Découvre FitMatch côté client
            </Texte>
            <Texte variante="secondaire">
              Le matching fonctionne déjà. Fais le questionnaire et regarde comment les coachs sont classés.
            </Texte>
            <Bouton titre="Essayer le matching" style="secondaire" onPress={essayerMatching} />
          </Section>

          {/* 5. Le prix. */}
          <Section>
            <View style={styles.carte}>
              <View style={styles.lignePrix}>
                <Texte style={styles.prix}>9,99 €</Texte>
                <Texte variante="secondaire">par mois</Texte>
              </View>
              <Texte variante="secondaire">
                Ta vitrine, ton classement dans le matching, des demandes illimitées. Sans engagement.
              </Texte>
              <Texte style={styles.offre}>2 mois offerts pour les inscrits de la liste d’attente</Texte>
              <Bouton titre="S’abonner pour 9,99 €/mois" onPress={sAbonner} />
              {/* Réassurance : qui encaisse, et honnêteté sur le mode test (aucun vrai prélèvement). */}
              <Texte variante="legende" style={styles.reassurance}>
                Paiement sécurisé par Stripe. Version de démonstration : aucun montant réel n’est prélevé.
              </Texte>
            </View>
          </Section>

          {/* 6. Les questions fréquentes : les objections, avec une réponse courte. */}
          <Section>
            <Texte variante="titre" accessibilityRole="header" niveauTitre={2}>
              Questions fréquentes
            </Texte>
            {QUESTIONS.map(({ question, reponse }) => (
              <View key={question} style={styles.question}>
                <Texte variante="corpsGras">{question}</Texte>
                <Texte variante="secondaire">{reponse}</Texte>
              </View>
            ))}
          </Section>

          {/* 7. Dernier appel + formulaire. onLayout donne sa position, pour y faire défiler. */}
          <View
            style={[styles.section, styles.sansTrait]}
            onLayout={(evenement) => {
              positionFormulaire.current = evenement.nativeEvent.layout.y;
            }}>
            <Texte variante="titre" accessibilityRole="header" niveauTitre={2}>
              Sois parmi les premiers coachs sur FitMatch
            </Texte>
            <FormulaireListeAttente />
          </View>
        </View>

        {/* 8. Pied de page. */}
        <View style={styles.pied}>
          <View style={[styles.colonne, styles.contenuPied]}>
            <Lien titre="Tu cherches un coach ? Ouvrir l’app" onPress={essayerApp} />
            <Texte variante="legende">{`Contact : ${EMAIL_CONTACT}`}</Texte>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

// Une section de la page, séparée de la suivante par un trait fin.
function Section({ children }: { children: ReactNode }) {
  return <View style={styles.section}>{children}</View>;
}

// Un lien texte souligné (action secondaire).
function Lien({ titre, onPress }: { titre: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8} style={styles.lien}>
      <Texte variante="lien" style={styles.texteLien}>
        {titre}
      </Texte>
    </Pressable>
  );
}

const LARGEUR_MAX = 720; // au-delà, les lignes de texte deviennent trop longues à lire

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  contenuPage: {
    flexGrow: 1,
  },
  colonne: {
    width: '100%',
    maxWidth: LARGEUR_MAX,
    alignSelf: 'center', // centre la colonne sur grand écran
    paddingHorizontal: espaces.xl,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: espaces.l,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.bordure,
  },
  marque: {
    fontFamily: polices.serifItalique, // logo en italique à empattements, style « Argile »
    fontSize: 26,
    color: couleurs.texte,
  },
  boutonEntete: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: espaces.l,
    borderRadius: arrondis.bouton,
    borderWidth: 1,
    borderColor: couleurs.accentTexte,
  },
  texteBoutonEntete: {
    fontFamily: polices.moyen,
    fontSize: 14,
    color: couleurs.accentTexte,
  },
  promesse: {
    // La promesse est le titre principal de la page : plus grande que les titres de section (34 px).
    // Instrument Serif est étroite, la phrase tient en 4 lignes sur un petit téléphone.
    fontSize: 40,
    lineHeight: 44,
  },
  section: {
    gap: espaces.m,
    paddingVertical: espaces.xxl,
    borderBottomWidth: 1,
    borderBottomColor: couleurs.bordure,
  },
  sansTrait: {
    borderBottomWidth: 0,
  },
  etape: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espaces.m,
  },
  numero: {
    width: 28,
    height: 28,
    borderRadius: arrondis.bouton,
    backgroundColor: couleurs.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texteNumero: {
    fontFamily: polices.semiGras,
    fontSize: 14,
    color: couleurs.texteSurAvatar,
  },
  texteEtape: {
    flex: 1, // le texte prend la place restante et passe à la ligne
  },
  carte: {
    gap: espaces.s,
    padding: espaces.xl,
    borderRadius: arrondis.carte,
    ...relief, // surface en relief (ombre douce + reflet)
    backgroundColor: couleurs.fondPanneau,
  },
  lignePrix: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: espaces.s,
  },
  prix: {
    fontFamily: polices.titre,
    fontSize: 34,
    color: couleurs.texte,
  },
  offre: {
    fontFamily: polices.semiGras,
    fontSize: 15,
    color: couleurs.succes,
  },
  reassurance: {
    textAlign: 'center',
    color: couleurs.texteSecondaire,
  },
  question: {
    gap: espaces.xs,
  },
  lien: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  texteLien: {
    textDecorationLine: 'underline',
  },
  pied: {
    marginTop: 'auto', // colle le pied de page en bas si la page est courte
    paddingVertical: espaces.l,
    backgroundColor: couleurs.fondPanneau,
    borderTopWidth: 1,
    borderTopColor: couleurs.bordure,
  },
  contenuPied: {
    alignItems: 'center',
    gap: espaces.xs,
  },
});
