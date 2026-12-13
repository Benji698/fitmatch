// Demandes de contact REÇUES par le coach [F-ESP-02] (espace coach, ticket F-01).
// Même principe que demandes.ts (côté client) : les écrans appellent ces fonctions
// sans savoir si les données viennent de Supabase ou de la démo.
// En mode démo, le coach connecté est Léa Martin (coach n° 1 des données de démo).
import {
  demandesDemoPourCoach,
  enregistrerStatutDemo,
  statutDemo,
  type StatutDemande,
} from '@/data/demandes';
import { supabase } from '@/lib/supabase';

// Le coach de démo : Léa Martin. C'est sa fiche que le visiteur contacte dans la démo du jury.
export const COACH_DEMO_ID = '1';

export type DemandeRecue = {
  id: string;
  client: { prenom: string; initiale: string }; // le coach voit le prénom et l'initiale du nom
  discipline: string;
  objectif: string;
  message: string;
  disponibilites: string;
  statut: StatutDemande;
  dateEnvoi: string; // date ISO
};

// ---------- Données de démonstration ----------

const JOUR = 24 * 60 * 60 * 1000;
const ilYA = (jours: number) => new Date(Date.now() - jours * JOUR).toISOString();

// Clients fictifs qui ont écrit à Léa (prénoms inventés pour la démo).
const RECUES_DEMO: DemandeRecue[] = [
  {
    id: 'r1',
    client: { prenom: 'Camille', initiale: 'D' },
    discipline: 'Yoga',
    objectif: 'Me détendre, gérer le stress',
    message: 'Bonjour Léa, je cherche des séances calmes pour décompresser après le travail.',
    disponibilites: 'Mardi et jeudi soir',
    statut: 'envoyee',
    dateEnvoi: ilYA(0.2),
  },
  {
    id: 'r2',
    client: { prenom: 'Thomas', initiale: 'B' },
    discipline: 'Méditation',
    objectif: 'Mieux dormir',
    message: 'Bonjour, est-ce que vous proposez des séances en visio ?',
    disponibilites: 'Le week-end',
    statut: 'envoyee',
    dateEnvoi: ilYA(2),
  },
  {
    id: 'r3',
    client: { prenom: 'Inès', initiale: 'L' },
    discipline: 'Yoga',
    objectif: 'Gagner en souplesse',
    message: 'Bonjour, je reprends le sport et je voudrais une séance découverte.',
    disponibilites: 'Mercredi matin',
    statut: 'acceptee',
    dateEnvoi: ilYA(6),
  },
];

// ---------- Fonctions utilisées par les écrans ----------

// Toutes les demandes reçues par le coach, de la plus récente à la plus ancienne.
export async function listerDemandesRecues(idCoach: string | null): Promise<DemandeRecue[]> {
  if (!supabase || !idCoach) {
    await new Promise((resolve) => setTimeout(resolve, 300)); // comme un vrai chargement
    // 1) Les clients fictifs, avec le statut éventuellement sauvegardé (accepté / refusé).
    const fictives = RECUES_DEMO.map((d) => ({ ...d, statut: statutDemo(d.id, d.statut) }));
    // 2) Les demandes envoyées par le visiteur à Léa depuis sa fiche (côté client de la démo).
    const duVisiteur: DemandeRecue[] = demandesDemoPourCoach(COACH_DEMO_ID).map((d) => ({
      id: d.id,
      client: { prenom: 'Toi', initiale: '' }, // en démo, le client, c'est le visiteur lui-même
      discipline: d.discipline,
      objectif: d.objectif,
      message: d.message,
      disponibilites: d.disponibilites,
      statut: d.statut,
      dateEnvoi: d.dateEnvoi,
    }));
    return [...duVisiteur, ...fictives].sort((a, b) => b.dateEnvoi.localeCompare(a.dateEnvoi));
  }

  const { data, error } = await supabase
    .from('demande_contact')
    .select('id_demande, objectif, message, disponibilites, statut_demande, date_envoi, discipline(libelle_discipline)')
    .eq('id_coach', idCoach)
    .order('date_envoi', { ascending: false });
  if (error) throw error;

  // TODO Supabase : lire le prénom du client (vue à créer, visible seulement par le coach concerné).
  const lignes = (data ?? []) as unknown as LigneRecue[];
  return lignes.map((l) => ({
    id: String(l.id_demande),
    client: { prenom: 'Client', initiale: '' },
    discipline: l.discipline?.libelle_discipline ?? '',
    objectif: l.objectif ?? '',
    message: l.message,
    disponibilites: l.disponibilites ?? '',
    statut: l.statut_demande,
    dateEnvoi: l.date_envoi,
  }));
}

// Forme d'une ligne renvoyée par la requête Supabase ci-dessus.
type LigneRecue = {
  id_demande: number;
  objectif: string | null;
  message: string;
  disponibilites: string | null;
  statut_demande: StatutDemande;
  date_envoi: string;
  discipline: { libelle_discipline: string } | null;
};

// Une seule demande reçue, ou null si elle n'existe pas (ou n'est pas adressée à ce coach).
export async function lireDemandeRecue(id: string, idCoach: string | null): Promise<DemandeRecue | null> {
  const demandes = await listerDemandesRecues(idCoach);
  return demandes.find((d) => d.id === id) ?? null;
}

// Le coach accepte ou refuse une demande encore en attente (seuls choix permis, règle de la base).
export async function repondreDemande(id: string, reponse: 'acceptee' | 'refusee'): Promise<void> {
  if (!supabase) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    enregistrerStatutDemo(id, reponse); // sauvegardé : le statut reste après un rechargement
    return;
  }
  // Le trigger controler_demande vérifie que c'est bien le coach et que la demande est 'envoyee'.
  const { error } = await supabase
    .from('demande_contact')
    .update({ statut_demande: reponse })
    .eq('id_demande', Number(id));
  if (error) throw error;
}
