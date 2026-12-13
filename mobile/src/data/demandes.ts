// Accès aux demandes de contact (côté client).
// Comme coachs.ts : les écrans appellent ces fonctions sans savoir d'où viennent les données.
// En mode démo (Supabase pas configuré), on travaille sur une petite liste en mémoire.
import { COACHS_DEMO } from '@/data/demo';
import { supabase } from '@/lib/supabase';

// Les 4 statuts de la base (enum statut_demande).
export type StatutDemande = 'envoyee' | 'acceptee' | 'refusee' | 'annulee';

// L'étape où en est la demande, du point de vue du client.
// Elle combine le statut, la date du rendez-vous et la présence d'un avis.
export type EtapeDemande =
  | 'attente' // envoyée, le coach n'a pas encore répondu
  | 'rdvAFixer' // acceptée, le coach n'a pas encore fixé le rendez-vous
  | 'rdvPrevu' // rendez-vous fixé, dans le futur
  | 'avisALaisser' // rendez-vous passé, pas encore d'avis : le client peut noter le coach
  | 'terminee' // rendez-vous passé et avis publié
  | 'refusee'
  | 'annulee';

export type DemandeClient = {
  id: string;
  coach: { id: string; slug: string; prenom: string; nom: string };
  discipline: string;
  objectif: string;
  message: string;
  disponibilites: string;
  statut: StatutDemande;
  dateEnvoi: string; // date au format ISO, ex. "2026-12-04T10:00:00Z"
  dateRendezVous: string | null;
  avisLaisse: boolean;
  monAvis: { note: number; commentaire: string } | null; // l'avis publié par le client, s'il existe
  etape: EtapeDemande;
};

// Calcule l'étape. Règle RG15 : l'avis n'est possible qu'une fois le rendez-vous PASSÉ,
// pas simplement parce que le coach a été contacté ou a accepté.
export function calculerEtape(
  statut: StatutDemande,
  dateRendezVous: string | null,
  avisLaisse: boolean,
  maintenant: number,
): EtapeDemande {
  if (statut === 'envoyee') return 'attente';
  if (statut === 'refusee') return 'refusee';
  if (statut === 'annulee') return 'annulee';
  // À partir d'ici, la demande est acceptée.
  if (!dateRendezVous) return 'rdvAFixer';
  if (new Date(dateRendezVous).getTime() > maintenant) return 'rdvPrevu';
  return avisLaisse ? 'terminee' : 'avisALaisser';
}

// ---------- Données de démonstration ----------

const JOUR = 24 * 60 * 60 * 1000; // un jour en millisecondes

// Date ISO décalée de quelques jours par rapport à aujourd'hui (négatif = dans le passé).
// Ainsi, les exemples restent cohérents quel que soit le jour où on lance l'app.
function ilYA(jours: number): string {
  return new Date(Date.now() + jours * JOUR).toISOString();
}

// Pareil, mais à 18 h pile : un rendez-vous tombe rarement à 9 h 58.
function rdvDans(jours: number): string {
  const date = new Date(Date.now() + jours * JOUR);
  date.setHours(18, 0, 0, 0);
  return date.toISOString();
}

// Résumé d'un coach de démo à partir de son id.
function coachDemo(id: string) {
  const coach = COACHS_DEMO.find((c) => c.id === id)!;
  return { id: coach.id, slug: coach.slug, prenom: coach.prenom, nom: coach.nom };
}

type DemandeBrute = Omit<DemandeClient, 'etape'>;

// "let" : la liste grandit quand on envoie une demande en mode démo.
let demandesDemo: DemandeBrute[] = [
  {
    id: 'd1',
    coach: coachDemo('1'),
    discipline: 'Yoga',
    objectif: 'Gagner en souplesse',
    message: 'Bonjour, je débute et je cherche des séances le soir.',
    disponibilites: 'Le soir en semaine',
    statut: 'acceptee',
    dateEnvoi: ilYA(-12),
    dateRendezVous: rdvDans(-2), // rendez-vous passé, pas d'avis : le client peut noter
    avisLaisse: false,
    monAvis: null,
  },
  {
    // Demande de test : rendez-vous d'hier, avis possible.
    id: 'd6',
    coach: coachDemo('6'),
    discipline: COACHS_DEMO[5].disciplines[0],
    objectif: 'Apprendre les bases de la boxe',
    message: 'Bonjour, je n’ai jamais boxé et je voudrais commencer avec un coach.',
    disponibilites: 'Le soir en semaine',
    statut: 'acceptee',
    dateEnvoi: ilYA(-6),
    dateRendezVous: rdvDans(-1),
    avisLaisse: false,
    monAvis: null,
  },
  {
    id: 'd2',
    coach: coachDemo('2'),
    discipline: 'Boxe anglaise',
    objectif: 'Reprendre le sport',
    message: 'Bonjour, je voudrais reprendre la boxe après deux ans d’arrêt.',
    disponibilites: 'Le soir en semaine',
    statut: 'envoyee',
    dateEnvoi: ilYA(-1),
    dateRendezVous: null,
    avisLaisse: false,
    monAvis: null,
  },
  {
    id: 'd3',
    coach: coachDemo('4'),
    discipline: COACHS_DEMO[3].disciplines[0],
    objectif: '',
    message: 'Bonjour, êtes-vous disponible le samedi matin ?',
    disponibilites: 'Le soir en semaine',
    statut: 'acceptee',
    dateEnvoi: ilYA(-4),
    dateRendezVous: rdvDans(3), // rendez-vous à venir : pas encore d'avis possible
    avisLaisse: false,
    monAvis: null,
  },
  {
    id: 'd4',
    coach: coachDemo('5'),
    discipline: COACHS_DEMO[4].disciplines[0],
    objectif: '',
    message: 'Bonjour, je souhaite une première séance découverte.',
    disponibilites: 'Le soir en semaine',
    statut: 'acceptee',
    dateEnvoi: ilYA(-30),
    dateRendezVous: rdvDans(-20),
    avisLaisse: true,
    monAvis: { note: 5, commentaire: 'Séance découverte au top, très à l’écoute.' },
  },
  {
    id: 'd5',
    coach: coachDemo('3'),
    discipline: COACHS_DEMO[2].disciplines[0],
    objectif: '',
    message: 'Bonjour, proposez-vous des cours à domicile ?',
    disponibilites: 'Le soir en semaine',
    statut: 'refusee',
    dateEnvoi: ilYA(-8),
    dateRendezVous: null,
    avisLaisse: false,
    monAvis: null,
  },
];

// ---------- Sauvegarde du mode démo (stockage local) ----------
// Sans base de données, on garde dans le stockage local de l'appareil (localStorage) :
// - les demandes envoyées par le visiteur, pour les retrouver après un rechargement ;
// - les changements de statut (réponse du coach, annulation du client).
// Le coach de démo et le client de démo voient ainsi la même chose, même après fermeture.
const CLE_ENVOYEES = 'fitmatch-demo-demandes-envoyees';
const CLE_STATUTS = 'fitmatch-demo-statuts-demandes';

// Lit une valeur JSON ; renvoie "defaut" si le stockage n'existe pas (fabrication du site) ou est abîmé.
function lireStockage<T>(cle: string, defaut: T): T {
  try {
    if (typeof localStorage === 'undefined') return defaut;
    const texte = localStorage.getItem(cle);
    return texte ? (JSON.parse(texte) as T) : defaut;
  } catch {
    return defaut;
  }
}

function ecrireStockage(cle: string, valeur: unknown): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Stockage plein ou interdit (navigation privée) : la démo continue en mémoire.
  }
}

// Statuts modifiés en démo, par identifiant de demande (ex. { d2: 'acceptee' }).
let statutsDemo: Record<string, StatutDemande> = {};
// Les demandes envoyées par le visiteur depuis la fiche d'un coach.
let envoyeesDemo: DemandeBrute[] = [];
// Le stockage est lu une seule fois, au premier besoin (et jamais pendant la fabrication du site).
let stockageLu = false;
function chargerStockageDemo() {
  if (stockageLu || supabase) return;
  stockageLu = true;
  statutsDemo = lireStockage(CLE_STATUTS, {});
  envoyeesDemo = lireStockage(CLE_ENVOYEES, []);
  // On remet les demandes sauvegardées en tête, sans doublon.
  const dejaLa = new Set(demandesDemo.map((d) => d.id));
  demandesDemo = [...envoyeesDemo.filter((d) => !dejaLa.has(d.id)), ...demandesDemo];
}

// Statut d'une demande en démo : celui sauvegardé s'il a changé, sinon celui d'origine.
export function statutDemo(id: string, statutDeDepart: StatutDemande): StatutDemande {
  chargerStockageDemo();
  return statutsDemo[id] ?? statutDeDepart;
}

// Enregistre un nouveau statut en démo (en mémoire et dans le stockage local).
export function enregistrerStatutDemo(id: string, statut: StatutDemande): void {
  chargerStockageDemo();
  statutsDemo = { ...statutsDemo, [id]: statut };
  ecrireStockage(CLE_STATUTS, statutsDemo);
}

// Demandes envoyées en démo à un coach donné (utilisé par l'espace coach, demandes-recues.ts).
export function demandesDemoPourCoach(idCoach: string): Omit<DemandeClient, 'etape'>[] {
  chargerStockageDemo();
  return demandesDemo
    .filter((d) => d.coach.id === idCoach)
    .map((d) => ({ ...d, statut: statutsDemo[d.id] ?? d.statut }));
}

// ---------- Fonctions utilisées par les écrans ----------

// Les demandes envoyées par le client connecté, de la plus récente à la plus ancienne.
export async function listerMesDemandes(idClient: string | null): Promise<DemandeClient[]> {
  const maintenant = Date.now();
  const avecEtape = (d: DemandeBrute): DemandeClient => ({
    ...d,
    etape: calculerEtape(d.statut, d.dateRendezVous, d.avisLaisse, maintenant),
  });

  if (!supabase || !idClient) {
    chargerStockageDemo();
    // Copie avant de trier ([...] au lieu de toSorted, inconnu du moteur JavaScript de l'iPhone).
    return [...demandesDemo]
      .sort((a, b) => b.dateEnvoi.localeCompare(a.dateEnvoi))
      .map((d) => avecEtape({ ...d, statut: statutsDemo[d.id] ?? d.statut })); // statut sauvegardé (réponse du coach…)
  }

  // 1) Les demandes, avec le slug du coach, la discipline et l'éventuel avis (tables liées).
  const { data, error } = await supabase
    .from('demande_contact')
    .select(
      'id_demande, objectif, message, statut_demande, date_envoi, date_rendez_vous, id_coach, ' +
        'disponibilites, coach(slug), discipline(libelle_discipline), avis(note, commentaire)',
    )
    .eq('id_client', idClient)
    .order('date_envoi', { ascending: false });
  if (error) throw error;

  // 2) Les prénoms et noms des coachs, lus dans la vue publique (la table utilisateur est privée).
  // On type les lignes à la main en attendant de générer les types Supabase.
  const lignes = (data ?? []) as unknown as LigneDemande[];
  const ids = [...new Set(lignes.map((l) => l.id_coach))];
  const { data: profils } = await supabase
    .from('vue_profil_public')
    .select('id_utilisateur, prenom, nom')
    .in('id_utilisateur', ids);
  // Map = dictionnaire id -> profil, pour retrouver chaque coach sans reparcourir la liste.
  const parId = new Map((profils ?? []).map((p) => [p.id_utilisateur as string, p]));

  return lignes.map((l) =>
    avecEtape({
      id: String(l.id_demande),
      coach: {
        id: l.id_coach,
        slug: l.coach?.slug ?? '',
        prenom: parId.get(l.id_coach)?.prenom ?? 'Coach',
        nom: parId.get(l.id_coach)?.nom ?? '',
      },
      discipline: l.discipline?.libelle_discipline ?? '',
      objectif: l.objectif ?? '',
      message: l.message,
      disponibilites: l.disponibilites ?? '',
      statut: l.statut_demande,
      dateEnvoi: l.date_envoi,
      dateRendezVous: l.date_rendez_vous,
      avisLaisse: premierAvis(l.avis) !== null,
      monAvis: premierAvis(l.avis),
    }),
  );
}

// Forme d'une ligne renvoyée par la requête Supabase ci-dessus.
type LigneDemande = {
  id_demande: number;
  objectif: string | null;
  message: string;
  statut_demande: StatutDemande;
  date_envoi: string;
  date_rendez_vous: string | null;
  id_coach: string;
  coach: { slug: string } | null;
  discipline: { libelle_discipline: string } | null;
  disponibilites: string | null;
  avis: AvisLigne | AvisLigne[] | null;
};
type AvisLigne = { note: number; commentaire: string | null };

// Supabase renvoie l'avis lié soit seul, soit dans un tableau : on récupère le premier, ou null.
function premierAvis(avis: LigneDemande['avis']): { note: number; commentaire: string } | null {
  const a = Array.isArray(avis) ? avis[0] : avis;
  return a ? { note: a.note, commentaire: a.commentaire ?? '' } : null;
}

// Ce que le client remplit dans le formulaire de demande.
export type NouvelleDemande = {
  idCoach: string;
  idClient: string | null; // null en mode démo (personne n'est connecté)
  discipline: string;
  objectif: string;
  message: string;
  disponibilites: string;
};

// Limites de longueur, identiques aux contraintes CHECK de la table demande_contact.
export const LIMITES_DEMANDE = { objectif: 200, message: 1000, disponibilites: 300 } as const;

// Envoie une demande de contact au coach. Lance une erreur si l'envoi échoue.
export async function envoyerDemande(demande: NouvelleDemande): Promise<void> {
  // Mode démo : on attend un peu (comme un vrai envoi) puis on ajoute la demande à la liste en mémoire.
  if (!supabase) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    chargerStockageDemo();
    const nouvelle: DemandeBrute = {
      id: `d${Date.now()}`, // identifiant unique basé sur l'heure
      coach: coachDemo(demande.idCoach),
      discipline: demande.discipline,
      objectif: demande.objectif,
      message: demande.message,
      disponibilites: demande.disponibilites,
      statut: 'envoyee',
      dateEnvoi: new Date().toISOString(),
      dateRendezVous: null,
      avisLaisse: false,
      monAvis: null,
    };
    demandesDemo = [nouvelle, ...demandesDemo];
    // Sauvegarde : la demande est retrouvée après un rechargement, côté client comme côté coach.
    envoyeesDemo = [nouvelle, ...envoyeesDemo];
    ecrireStockage(CLE_ENVOYEES, envoyeesDemo);
    return;
  }
  const { error } = await supabase.from('demande_contact').insert({
    id_coach: demande.idCoach,
    id_client: demande.idClient,
    // TODO Supabase : retrouver l'id de la discipline choisie (table discipline).
    // En attendant, on la rappelle en tête de l'objectif.
    id_discipline: null,
    objectif: demande.objectif ? `${demande.discipline} : ${demande.objectif}` : demande.discipline,
    message: demande.message,
    disponibilites: demande.disponibilites || null,
    // Le statut 'envoyee' est imposé par la base (trigger controler_demande).
  });
  if (error) throw error;
}

// Une seule demande du client, ou null si elle n'existe pas (ou n'est pas à lui).
export async function lireDemande(id: string, idClient: string | null): Promise<DemandeClient | null> {
  // Version simple : on réutilise la liste. Suffisant, un client a peu de demandes.
  const demandes = await listerMesDemandes(idClient);
  return demandes.find((d) => d.id === id) ?? null;
}

// Limite de longueur du commentaire, identique à la contrainte CHECK de la table avis.
export const LIMITE_COMMENTAIRE = 1000;

// Ce que le client envoie pour publier son avis.
export type NouvelAvis = {
  idDemande: string;
  note: number; // de 1 à 5
  commentaire: string;
  auteur: string; // prénom + initiale du nom, affiché sur la fiche du coach
};

// Publie l'avis. Lance une erreur si la publication échoue.
// La base refuse l'avis si le rendez-vous n'est pas encore passé ou si un avis existe déjà (RG15).
export async function publierAvis(avis: NouvelAvis): Promise<void> {
  if (!supabase) {
    // Mode démo : on marque la demande "avis laissé" et on ajoute l'avis sur la fiche du coach.
    await new Promise((resolve) => setTimeout(resolve, 600));
    const demande = demandesDemo.find((d) => d.id === avis.idDemande);
    if (!demande) throw new Error('Demande introuvable');
    demandesDemo = demandesDemo.map((d) => (d.id === avis.idDemande ? { ...d, avisLaisse: true, monAvis: { note: avis.note, commentaire: avis.commentaire } } : d));
    const coach = COACHS_DEMO.find((c) => c.id === demande.coach.id);
    coach?.avis.unshift({
      auteur: avis.auteur,
      note: avis.note,
      commentaire: avis.commentaire,
      date: new Date().toISOString().slice(0, 10), // "AAAA-MM-JJ"
    });
    return;
  }
  const { error } = await supabase.from('avis').insert({
    id_demande: Number(avis.idDemande),
    note: avis.note,
    commentaire: avis.commentaire || null,
    // L'auteur n'est pas stocké : la base le retrouve grâce à la demande (id_client).
  });
  if (error) throw error;
}

// Coordonnées du coach (e-mail, téléphone) : visibles seulement quand la demande est acceptée.
export type Coordonnees = { email: string; telephone: string | null };

export async function lireCoordonnees(demande: DemandeClient): Promise<Coordonnees | null> {
  if (demande.statut !== 'acceptee') return null;
  if (!supabase) {
    // Mode démo : coordonnées fictives (domaine example.fr, réservé aux exemples).
    return { email: `${demande.coach.slug}@example.fr`, telephone: '+33600000000' };
  }
  // La vue vue_coordonnees_coach ne renvoie une ligne que pour MES demandes acceptées.
  const { data, error } = await supabase
    .from('vue_coordonnees_coach')
    .select('email, telephone')
    .eq('id_demande', Number(demande.id))
    .maybeSingle(); // 0 ou 1 ligne
  if (error) throw error;
  return data ? { email: data.email as string, telephone: (data.telephone as string | null) ?? null } : null;
}

// Annule une demande encore en attente (seul changement de statut permis au client).
export async function annulerDemande(id: string): Promise<void> {
  if (!supabase) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    enregistrerStatutDemo(id, 'annulee');
    return;
  }
  const { error } = await supabase
    .from('demande_contact')
    .update({ statut_demande: 'annulee' })
    .eq('id_demande', Number(id));
  if (error) throw error;
}
