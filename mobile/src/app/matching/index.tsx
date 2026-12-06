// Écran « Matching » [F-CLI-05] : 5 questions, une par écran, pour trouver son coach.
// Ordre : objectif, discipline, budget, lieu, disponibilités.
// En haut : une croix pour quitter et la barre de progression. En bas : « Continuer »,
// qui devient « Voir mes coachs » à la dernière question et ouvre les résultats.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BarreProgression } from '@/components/barre-progression';
import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { Icone } from '@/components/icone';
import { Puce } from '@/components/puce';
import { Texte } from '@/components/texte';
import {
  BUDGETS,
  disciplinesProposees,
  DISPONIBILITES,
  LIEUX,
  memoriserReponses,
  OBJECTIFS,
  type Choix,
  type Reponses,
  versParametres,
} from '@/data/matching';
import { arrondis, couleurs, creux, espaces, relief, zoneTactile } from '@/theme/theme';

const NB_QUESTIONS = 5;

// Calculé une seule fois, hors du composant (la liste des coachs ne change pas pendant le questionnaire).
const DISCIPLINES = disciplinesProposees();

// Titre et aide de chaque question (l'index 0 correspond à la question 1).
const QUESTIONS = [
  { titre: 'Quel est ton objectif ?', aide: 'Choisis ce qui compte le plus pour toi en ce moment.' },
  { titre: 'Une discipline en tête ?', aide: 'Plusieurs choix possibles. Sinon, on te conseille selon ton objectif.' },
  { titre: 'Quel budget par séance ?', aide: 'Les coachs un peu au-dessus restent proposés, plus bas dans la liste.' },
  { titre: 'Où veux-tu t’entraîner ?', aide: 'Plusieurs choix possibles.' },
  { titre: 'Quand es-tu disponible ?', aide: 'Plusieurs choix possibles. On le reprendra dans ta demande de contact.' },
];

export default function Matching() {
  // Numéro de la question affichée (de 1 à 5).
  const [etape, setEtape] = useState(1);
  // Réponses en cours. Un tableau vide = "peu importe".
  const [objectif, setObjectif] = useState('');
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [budget, setBudget] = useState('');
  const [lieux, setLieux] = useState<string[]>([]);
  const [disponibilites, setDisponibilites] = useState<string[]>([]);
  // "tente" passe à true si on appuie sur Continuer sans avoir répondu à une question obligatoire.
  const [tente, setTente] = useState(false);

  // Les questions 1 (objectif) et 3 (budget) demandent une réponse ; les autres acceptent "peu importe".
  const reponseManquante = (etape === 1 && !objectif) || (etape === 3 && !budget);
  const derniere = etape === NB_QUESTIONS;

  const continuer = () => {
    if (reponseManquante) {
      setTente(true); // affiche le message « Choisis une réponse »
      return;
    }
    setTente(false);
    if (!derniere) {
      setEtape(etape + 1);
      return;
    }
    // Dernière question : on garde les réponses en mémoire (pour la demande de contact)
    // et on ouvre les résultats, réponses dans l'adresse.
    const reponses: Reponses = { objectif, disciplines, budget, lieux, disponibilites };
    memoriserReponses(reponses);
    // replace (et non push) : le questionnaire est remplacé par les résultats, un retour ramène à l'accueil.
    router.replace({ pathname: '/matching/resultats', params: versParametres(reponses) });
  };

  const precedente = () => {
    setTente(false);
    setEtape(etape - 1);
  };

  const { titre, aide } = QUESTIONS[etape - 1];

  return (
    <Ecran
      piedDePage={
        <View style={styles.pied}>
          {tente && reponseManquante ? (
            <Texte variante="petit" style={styles.erreur}>
              Choisis une réponse pour continuer.
            </Texte>
          ) : null}
          <Bouton titre={derniere ? 'Voir mes coachs' : 'Continuer'} onPress={continuer} />
          {etape > 1 ? <Bouton titre="Question précédente" style="discret" onPress={precedente} /> : null}
        </View>
      }>
      {/* Haut d'écran : croix pour quitter + progression. */}
      <View style={styles.haut}>
        <Pressable
          // Ouvert par un lien direct (sans écran précédent) : on renvoie vers l'accueil de l'app.
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/accueil'))}
          style={({ pressed }) => [styles.boutonFermer, pressed ? styles.appuye : null]}
          accessibilityRole="button"
          accessibilityLabel="Quitter le questionnaire">
          <Icone nom="fermer" taille={20} couleur={couleurs.texte} />
        </Pressable>
        <View style={styles.progression}>
          <BarreProgression etape={etape} total={NB_QUESTIONS} />
        </View>
      </View>

      <View style={styles.entete}>
        <Texte variante="titre" accessibilityRole="header">
          {titre}
        </Texte>
        <Texte variante="secondaire">{aide}</Texte>
      </View>

      {/* Contenu de la question affichée. */}
      {etape === 1 ? <ListeUnique choix={OBJECTIFS} valeur={objectif} onChoisir={setObjectif} /> : null}
      {etape === 2 ? (
        <ListePuces
          options={DISCIPLINES}
          valeurs={disciplines}
          onChange={setDisciplines}
          libelleVide="Conseille-moi"
        />
      ) : null}
      {etape === 3 ? <ListeUnique choix={BUDGETS} valeur={budget} onChoisir={setBudget} /> : null}
      {etape === 4 ? <ListePuces options={LIEUX} valeurs={lieux} onChange={setLieux} libelleVide="Peu importe" /> : null}
      {etape === 5 ? (
        <ListePuces
          options={DISPONIBILITES}
          valeurs={disponibilites}
          onChange={setDisponibilites}
          libelleVide="Je suis flexible"
        />
      ) : null}
    </Ecran>
  );
}

// ---------- Question à choix unique : une grande ligne par réponse ----------

function ListeUnique({ choix, valeur, onChoisir }: { choix: Choix[]; valeur: string; onChoisir: (id: string) => void }) {
  return (
    <View style={styles.liste} accessibilityRole="radiogroup">
      {choix.map((option) => {
        const choisi = option.id === valeur;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChoisir(option.id)}
            style={({ pressed }) => [styles.option, choisi ? styles.optionChoisie : null, pressed ? styles.appuye : null]}
            accessibilityRole="radio"
            accessibilityState={{ checked: choisi }}>
            <Texte variante={choisi ? 'corpsGras' : 'corps'} style={[styles.texteOption, choisi ? styles.texteChoisi : null]}>
              {option.libelle}
            </Texte>
            {/* Rond à droite : plein et coché quand la réponse est choisie. */}
            <View style={[styles.rond, choisi ? styles.rondChoisi : null]}>
              {choisi ? <Icone nom="valider" taille={14} couleur={couleurs.accent} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- Question à choix multiples : des puces ----------
// La première puce ("Peu importe"…) est cochée quand rien d'autre ne l'est, et vide la sélection.

type PropsPuces = {
  options: string[];
  valeurs: string[];
  onChange: (valeurs: string[]) => void;
  libelleVide: string;
};

function ListePuces({ options, valeurs, onChange, libelleVide }: PropsPuces) {
  // Coche ou décoche une option : on l'enlève si elle y est, sinon on l'ajoute.
  const basculer = (option: string) => {
    onChange(valeurs.includes(option) ? valeurs.filter((v) => v !== option) : [...valeurs, option]);
  };

  return (
    <View style={styles.puces}>
      <Puce libelle={libelleVide} selectionnee={valeurs.length === 0} onPress={() => onChange([])} />
      {options.map((option) => (
        <Puce key={option} libelle={option} selectionnee={valeurs.includes(option)} onPress={() => basculer(option)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  haut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
  },
  boutonFermer: {
    width: zoneTactile,
    height: zoneTactile,
    borderRadius: zoneTactile / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  progression: {
    flex: 1, // la barre prend toute la place à droite de la croix
  },
  appuye: {
    opacity: 0.7,
  },
  entete: {
    gap: espaces.s,
    paddingTop: espaces.s,
  },
  liste: {
    gap: espaces.s,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    minHeight: 60,
    paddingHorizontal: espaces.l,
    borderRadius: arrondis.carte,
    borderCurve: 'continuous',
    backgroundColor: couleurs.verre,
    ...relief, // surface en relief (ombre douce + reflet)
  },
  optionChoisie: {
    backgroundColor: couleurs.accent, // la réponse choisie se remplit de terre cuite
  },
  texteOption: {
    flex: 1, // le texte prend la place, le rond reste collé à droite
  },
  texteChoisi: {
    color: couleurs.surAccent, // texte crème sur la terre cuite
  },
  rond: {
    width: 24,
    height: 24,
    borderRadius: 12,
    ...creux, // rond ou case vide : creusé dans le fond
    alignItems: 'center',
    justifyContent: 'center',
  },
  rondChoisi: {
    // Rond coché : rond crème avec la coche terre cuite dedans.
    boxShadow: 'none',
    backgroundColor: couleurs.surAccent,
  },
  puces: {
    flexDirection: 'row',
    flexWrap: 'wrap', // les puces passent à la ligne quand la largeur est pleine
    gap: espaces.s,
  },
  pied: {
    gap: espaces.s,
  },
  erreur: {
    color: couleurs.erreur,
    textAlign: 'center',
  },
});
