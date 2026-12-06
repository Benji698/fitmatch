// Composant de texte de l'app. En React Native, tout texte affiché doit être
// dans un <Text>. On l'enveloppe ici pour appliquer automatiquement
// les polices et les couleurs du thème, selon une "variante".
import { StyleSheet, Text, type TextProps } from 'react-native';

import { couleurs, polices, tailles } from '@/theme/theme';

// Les variantes disponibles. Chaque écran choisit une variante
// au lieu de redéfinir taille, police et couleur à la main.
type Variante =
  | 'grandTitre'
  | 'titre'
  | 'sousTitre'
  | 'nom'
  | 'corps'
  | 'corpsGras'
  | 'secondaire'
  | 'petit'
  | 'legende'
  | 'lien';

type Props = TextProps & {
  variante?: Variante;
  // Sur le web, un titre (accessibilityRole="header") devient une balise <h1>.
  // niveauTitre={2} en fait un <h2> : Google attend un seul <h1> par page.
  // Sans effet sur téléphone.
  niveauTitre?: 2 | 3;
};

export function Texte({ variante = 'corps', style, niveauTitre, ...reste }: Props) {
  // "aria-level" est lu par la version web de React Native pour choisir h2, h3…
  // (il n'existe pas dans les types de React Native, d'où la conversion de type).
  const niveau = niveauTitre ? ({ 'aria-level': niveauTitre } as unknown as TextProps) : null;
  // Si l'écran change la taille du texte (fontSize) sans donner de hauteur de ligne (lineHeight),
  // la hauteur de ligne de la variante resterait trop petite et couperait le haut des lettres
  // (ex. une note « 5,0 » en 28 px avec la hauteur de ligne de 23 px de « corps »).
  // On calcule alors une hauteur de ligne adaptée : 1,3 fois la taille du texte.
  const styleAplati = StyleSheet.flatten(style);
  const hauteurAdaptee =
    styleAplati?.fontSize && styleAplati.lineHeight === undefined
      ? { lineHeight: Math.round(styleAplati.fontSize * 1.3) }
      : null;
  // On combine le style de la variante avec un éventuel style passé en plus.
  // Le style passé en dernier gagne en cas de conflit.
  return <Text style={[styles[variante], style, hauteurAdaptee]} {...reste} {...niveau} />;
}

// StyleSheet.create prépare les styles une seule fois, au chargement du fichier,
// au lieu de recréer un objet à chaque affichage (meilleures performances).
const styles = StyleSheet.create({
  // Titres en Instrument Serif (police à empattements, fine) : on les écrit plus grand
  // que la police du texte pour qu'ils gardent du poids. Le texte reste en Plus Jakarta Sans.
  grandTitre: {
    fontFamily: polices.serif,
    fontSize: 40,
    lineHeight: 44,
    color: couleurs.texte,
  },
  titre: {
    fontFamily: polices.serif,
    fontSize: 34,
    lineHeight: 38,
    color: couleurs.texte,
  },
  sousTitre: {
    fontFamily: polices.serif,
    fontSize: 25,
    lineHeight: 30,
    color: couleurs.texte,
  },
  // Nom d’un coach sur une carte : très gras, un peu plus grand que le texte courant.
  nom: {
    fontFamily: polices.titre,
    fontSize: 16,
    color: couleurs.texte,
  },
  corps: {
    fontFamily: polices.normal,
    fontSize: tailles.corps,
    lineHeight: 23,
    color: couleurs.texte,
  },
  corpsGras: {
    fontFamily: polices.semiGras,
    fontSize: tailles.corps,
    color: couleurs.texte,
  },
  secondaire: {
    fontFamily: polices.normal,
    fontSize: tailles.corps,
    lineHeight: 22,
    color: couleurs.texteSecondaire,
  },
  petit: {
    fontFamily: polices.moyen,
    fontSize: tailles.petit,
    color: couleurs.texteSecondaire,
  },
  legende: {
    fontFamily: polices.moyen,
    fontSize: tailles.legende,
    color: couleurs.texteDiscret,
  },
  lien: {
    fontFamily: polices.semiGras,
    fontSize: tailles.petit,
    color: couleurs.accentTexte, // terre cuite foncée, lisible
  },
});
