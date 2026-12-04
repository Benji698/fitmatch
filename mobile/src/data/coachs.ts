// Accès aux données des coachs.
// Les écrans appellent ces fonctions sans savoir d'où viennent les données :
// pour l'instant la démo (demo.ts), plus tard Supabase. Seul ce fichier changera.
// Les fonctions sont "async" (elles renvoient une promesse) car une vraie requête réseau prend du temps.
import { COACHS_DEMO, type Coach, type CoachResume } from '@/data/demo';

// Moyenne des notes arrondie à 1 chiffre après la virgule, ou null s'il n'y a pas d'avis.
// (Dans la base, ce calcul est fait par la vue vue_coach_stats.)
export function noteMoyenne(coach: Coach): number | null {
  if (coach.avis.length === 0) return null;
  const total = coach.avis.reduce((somme, avis) => somme + avis.note, 0);
  return Math.round((total / coach.avis.length) * 10) / 10;
}

// Transforme une fiche complète en résumé pour les listes.
export function resumer(coach: Coach): CoachResume {
  // Prix le plus bas parmi les formules (null si aucune formule).
  const prix = coach.formules.map((formule) => formule.prix);
  return {
    id: coach.id,
    slug: coach.slug,
    prenom: coach.prenom,
    nom: coach.nom,
    disciplinePrincipale: coach.disciplines[0] ?? '',
    disciplines: coach.disciplines,
    ville: coach.ville,
    note: noteMoyenne(coach),
    nombreAvis: coach.avis.length,
    prixDepuis: prix.length > 0 ? Math.min(...prix) : null,
    proVerifie: coach.proVerifie,
    diplomeVerifie: coach.formations.some((formation) => formation.verifiee),
  };
}

// Liste des coachs publiés (résumés). Le filtrage se fait ensuite dans l'écran Explorer.
export async function listerCoachs(): Promise<CoachResume[]> {
  // TODO Supabase : lire la table coach (vitrines publiées) avec leurs disciplines et formules.
  return COACHS_DEMO.map(resumer);
}

// Fiche complète d'un coach à partir de son slug, ou null s'il n'existe pas.
export async function lireCoach(slug: string): Promise<Coach | null> {
  // TODO Supabase : lire le coach et ses tables liées (formation, experience, formule, avis…).
  return COACHS_DEMO.find((coach) => coach.slug === slug) ?? null;
}

// Fiche complète d'un coach à partir de son identifiant (utilisé par l'écran de demande,
// dont l'adresse contient l'id du coach et non son slug).
export async function lireCoachParId(id: string): Promise<Coach | null> {
  // TODO Supabase : même requête que lireCoach, mais filtrée sur id_coach.
  return COACHS_DEMO.find((coach) => coach.id === id) ?? null;
}

