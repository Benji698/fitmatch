// Matching [F-CLI-05] : les 5 questions du questionnaire et le calcul du score de chaque coach.
// Le score va de 0 à 100 et additionne 4 critères pondérés (cahier des charges §8) :
//   discipline 40 pts, budget 25 pts, lieu 20 pts, public 15 pts.
// La distance n'est pas encore comptée : l'app ne connaît pas encore la position du client.
// Plus tard, ce calcul sera fait côté serveur (fonction SQL appelée avec supabase.rpc) ;
// les écrans n'auront pas à changer, seul ce fichier changera.
import { resumer } from '@/data/coachs';
import { COACHS_DEMO, type Coach, type CoachResume } from '@/data/demo';

// ---------- Les questions ----------

// Une réponse possible : "id" sert dans le code et l'adresse, "libelle" est affiché.
export type Choix = { id: string; libelle: string };

// Q1. Objectif. Pour chacun : les disciplines qui y répondent et le public qui y correspond
// (servent à noter les coachs quand le client ne choisit pas de discipline lui-même).
type Objectif = Choix & { disciplines: string[]; public: string | null };

export const OBJECTIFS: Objectif[] = [
  {
    id: 'forme',
    libelle: 'Me remettre en forme',
    disciplines: ['Remise en forme', 'Course à pied', 'Pilates', 'Musculation'],
    public: 'Débutants',
  },
  {
    id: 'poids',
    libelle: 'Perdre du poids',
    disciplines: ['Remise en forme', 'Musculation', 'Course à pied', 'Boxe anglaise'],
    public: 'Personnes en surpoids',
  },
  {
    id: 'force',
    libelle: 'Gagner en force et en muscle',
    disciplines: ['Musculation', 'Préparation physique', 'Boxe anglaise'],
    public: null,
  },
  {
    id: 'stress',
    libelle: 'Me détendre, gérer le stress',
    disciplines: ['Yoga', 'Méditation', 'Massage bien-être', 'Stretching'],
    public: null,
  },
  {
    id: 'competition',
    libelle: 'Préparer une course ou une compétition',
    disciplines: ['Course à pied', 'Préparation physique', 'Boxe anglaise'],
    public: 'Sportifs confirmés',
  },
  {
    id: 'reprise',
    libelle: 'Reprendre après une blessure ou une grossesse',
    disciplines: ['Pilates', 'Stretching', 'Drainage lymphatique', 'Yoga'],
    public: 'Rééducation et reprise',
  },
];

// Q2. Disciplines : on propose celles que pratiquent les coachs publiés, sans doublon.
// "Set" garde chaque valeur une seule fois ; on trie par ordre alphabétique français.
export function disciplinesProposees(): string[] {
  const toutes = new Set(COACHS_DEMO.flatMap((coach) => coach.disciplines));
  return [...toutes].sort((a, b) => a.localeCompare(b, 'fr'));
}

// Q3. Budget maximum par séance (null = peu importe).
export const BUDGETS: (Choix & { max: number | null })[] = [
  { id: '30', libelle: 'Moins de 30 €', max: 30 },
  { id: '45', libelle: 'Jusqu’à 45 €', max: 45 },
  { id: '60', libelle: 'Jusqu’à 60 €', max: 60 },
  { id: 'libre', libelle: 'Peu importe', max: null },
];

// Q4. Lieux (mêmes libellés que la table lieu_exercice).
export const LIEUX: string[] = ['À domicile', 'En salle', 'En extérieur', 'En cabinet', 'En visio'];

// Q5. Disponibilités. Les coachs n'indiquent pas encore leurs horaires : cette réponse
// ne compte pas dans le score, mais elle pré-remplit la demande de contact.
export const DISPONIBILITES: string[] = ['Le matin', 'Le midi', 'Le soir en semaine', 'Le week-end'];

// ---------- Les réponses ----------

// Réponses du client. Un tableau vide veut dire "peu importe" / "conseille-moi".
export type Reponses = {
  objectif: string; // id d'un OBJECTIFS
  disciplines: string[];
  budget: string; // id d'un BUDGETS
  lieux: string[];
  disponibilites: string[];
};

// Dernières réponses, gardées en mémoire tant que l'app est ouverte : le formulaire de contact
// s'en sert pour pré-remplir l'objectif et les disponibilités.
let dernieresReponses: Reponses | null = null;

export function memoriserReponses(reponses: Reponses) {
  dernieresReponses = reponses;
}

export function lireDernieresReponses(): Reponses | null {
  return dernieresReponses;
}

// Libellé de l'objectif choisi (ex. "Perdre du poids"), ou '' s'il est inconnu.
export function libelleObjectif(id: string): string {
  return OBJECTIFS.find((objectif) => objectif.id === id)?.libelle ?? '';
}

// Les réponses voyagent dans l'adresse de l'écran Résultats (ex. ?lieux=En salle|En visio) :
// ainsi, revenir en arrière ou recharger la page garde les mêmes résultats.
const SEPARATEUR = '|';

export function versParametres(reponses: Reponses): Record<string, string> {
  return {
    objectif: reponses.objectif,
    disciplines: reponses.disciplines.join(SEPARATEUR),
    budget: reponses.budget,
    lieux: reponses.lieux.join(SEPARATEUR),
    disponibilites: reponses.disponibilites.join(SEPARATEUR),
  };
}

export function depuisParametres(params: Partial<Record<keyof Reponses, string>>): Reponses {
  // "a|b" -> ['a', 'b'] ; chaîne vide ou absente -> [].
  const liste = (texte?: string) => (texte ? texte.split(SEPARATEUR) : []);
  return {
    objectif: params.objectif ?? '',
    disciplines: liste(params.disciplines),
    budget: params.budget ?? 'libre',
    lieux: liste(params.lieux),
    disponibilites: liste(params.disponibilites),
  };
}

// ---------- Le score ----------

export type ResultatMatching = {
  coach: CoachResume;
  score: number; // de 0 à 100
  raison: string; // raison principale, affichée sous le score
};

// Prix d'une séance : on prend la formule à 1 séance la moins chère.
// Si le coach ne vend que des packs, on ramène le pack au prix d'une séance.
function prixSeance(coach: Coach): number | null {
  const prixUnitaires = coach.formules.map((formule) => formule.prix / formule.nbSeances);
  const seancesSimples = coach.formules.filter((formule) => formule.nbSeances === 1).map((formule) => formule.prix);
  const liste = seancesSimples.length > 0 ? seancesSimples : prixUnitaires;
  return liste.length > 0 ? Math.round(Math.min(...liste)) : null;
}

// Calcule le score d'un coach et la raison principale qui l'explique.
function noter(coach: Coach, reponses: Reponses): { score: number; raison: string; disciplineOk: boolean } {
  const objectif = OBJECTIFS.find((o) => o.id === reponses.objectif);
  // Raisons trouvées, de la plus forte à la plus faible : on affichera la première.
  const raisons: string[] = [];
  let score = 0;

  // 1) Discipline (40 pts). Disciplines choisies par le client, sinon celles de son objectif.
  const voulues = reponses.disciplines.length > 0 ? reponses.disciplines : (objectif?.disciplines ?? []);
  const principale = coach.disciplines[0];
  if (voulues.length === 0) {
    score += 40; // aucune préférence : tous les coachs conviennent
  } else if (voulues.includes(principale)) {
    score += 40; // c'est sa spécialité
    raisons.push(`Spécialiste ${principale.toLowerCase()}`);
  } else {
    const secondaire = coach.disciplines.find((d) => voulues.includes(d));
    if (secondaire) {
      score += 28; // il la pratique, mais ce n'est pas sa discipline principale
      raisons.push(`Pratique aussi ${secondaire.toLowerCase()}`);
    }
  }

  // 2) Public (15 pts) : le coach accompagne-t-il le public lié à l'objectif ?
  if (!objectif?.public) {
    score += 15;
  } else if (coach.publics.includes(objectif.public)) {
    score += 15;
    raisons.push(`Habitué·e : ${objectif.public.toLowerCase()}`);
  }

  // 3) Lieu (20 pts) : au moins un lieu en commun.
  if (reponses.lieux.length === 0) {
    score += 20;
  } else {
    const lieuCommun = coach.lieux.find((lieu) => reponses.lieux.includes(lieu));
    if (lieuCommun) {
      score += 20;
      raisons.push(`Séances ${lieuCommun.toLowerCase()}`);
    }
  }

  // 4) Budget (25 pts). Moitié des points si le prix dépasse de 10 € au plus.
  const max = BUDGETS.find((b) => b.id === reponses.budget)?.max ?? null;
  const prix = prixSeance(coach);
  if (max === null || prix === null) {
    score += 25;
  } else if (prix <= max) {
    score += 25;
    raisons.push(`Dans ton budget : ${prix} € la séance`);
  } else if (prix <= max + 10) {
    score += 12;
  }

  // disciplineOk : le coach pratique au moins une discipline voulue (ou le client n'a pas de préférence).
  const disciplineOk = voulues.length === 0 || coach.disciplines.some((d) => voulues.includes(d));
  return { score, raison: raisons[0] ?? 'Peut t’accompagner', disciplineOk };
}


// Liste des coachs qui correspondent aux réponses, du plus compatible au moins compatible.
export async function matcherCoachs(reponses: Reponses): Promise<ResultatMatching[]> {
  // TODO Supabase : supabase.rpc('matcher_coachs', { ...reponses }) fera ce calcul dans la base.
  return (
    COACHS_DEMO.map((coach) => ({ coach, ...noter(coach, reponses) }))
      // On ne propose pas un coach qui ne pratique aucune des disciplines voulues :
      // un coach de boxe ne répond pas à « gérer le stress », même s'il est dans le budget.
      .filter((resultat) => resultat.disciplineOk)
      .sort((a, b) => b.score - a.score) // tri décroissant : le meilleur score en premier
      .map(({ coach, score, raison }) => ({ coach: resumer(coach), score, raison }))
  );
}
