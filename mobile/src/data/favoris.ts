// Favoris du client [F-CLI-07] : ajouter un coach à ses favoris et l'en retirer (règle RG19).
// La liste est gardée dans un petit "magasin" partagé par tous les écrans :
// quand on met un cœur sur la fiche d'un coach, l'onglet Favoris est à jour tout de suite.
// En mode démo (sans Supabase), les favoris restent en mémoire tant que l'app est ouverte.
import { useSyncExternalStore } from 'react';

import type { CoachResume } from '@/data/demo';
import { supabase } from '@/lib/supabase';

// ---------- Le magasin ----------

// Identifiants des coachs favoris, du plus récent au plus ancien.
// En démo, on en met deux pour que l'onglet ne soit pas vide au premier lancement.
let idsFavoris: string[] = supabase ? [] : ['1', '5'];

// Fonctions à prévenir quand la liste change (les écrans abonnés se redessinent).
const abonnes = new Set<() => void>();

function changer(nouveaux: string[]) {
  idsFavoris = nouveaux; // nouveau tableau : React voit que la valeur a changé
  abonnes.forEach((prevenir) => prevenir());
}

function sAbonner(prevenir: () => void) {
  abonnes.add(prevenir);
  return () => abonnes.delete(prevenir); // désabonnement quand l'écran disparaît
}

// Hook pour les écrans : renvoie la liste des identifiants favoris, toujours à jour.
// useSyncExternalStore est la façon prévue par React de lire une donnée extérieure aux composants.
// Le 3e argument sert à la fabrication des pages du site web (rendu statique) :
// à ce moment-là, aucun visiteur n'a encore de favoris, on part donc d'une liste vide.
const AUCUN_FAVORI: string[] = [];
export function useIdsFavoris(): string[] {
  return useSyncExternalStore(sAbonner, () => idsFavoris, () => AUCUN_FAVORI);
}

// ---------- Lecture ----------

// Charge les favoris du client depuis la base (à appeler à l'ouverture de l'onglet Favoris).
export async function chargerFavoris(idClient: string | null): Promise<void> {
  if (!supabase || !idClient) return; // démo : la liste en mémoire suffit
  const { data, error } = await supabase
    .from('favori')
    .select('id_coach')
    .eq('id_client', idClient)
    .order('date_ajout', { ascending: false }); // le dernier ajouté en premier
  if (error) throw error;
  changer(data.map((ligne) => ligne.id_coach as string));
}

// Garde les coachs favoris, dans l'ordre des favoris (le plus récent en premier).
// Fonction simple (sans réseau) : l'onglet Favoris la rappelle à chaque changement de la liste.
export function garderFavoris(coachs: CoachResume[], ids: string[]): CoachResume[] {
  // Map : retrouver un coach par son id sans reparcourir toute la liste à chaque fois.
  const parId = new Map(coachs.map((coach) => [coach.id, coach]));
  // flatMap : on garde l'ordre des favoris et on ignore un coach qui n'est plus publié.
  return ids.flatMap((id) => {
    const coach = parId.get(id);
    return coach ? [coach] : [];
  });
}

// ---------- Écriture ----------

// Ajoute ou retire un coach des favoris.
// L'écran change tout de suite ("mise à jour optimiste") ; si la base refuse, on revient en arrière.
export async function basculerFavori(idClient: string | null, idCoach: string): Promise<void> {
  const avant = idsFavoris;
  const etaitFavori = avant.includes(idCoach);
  changer(etaitFavori ? avant.filter((id) => id !== idCoach) : [idCoach, ...avant]);

  if (!supabase || !idClient) return; // démo : rien à enregistrer
  const reponse = etaitFavori
    ? await supabase.from('favori').delete().match({ id_client: idClient, id_coach: idCoach })
    : await supabase.from('favori').insert({ id_client: idClient, id_coach: idCoach });
  if (reponse.error) {
    changer(avant); // échec : on remet la liste d'avant
    throw reponse.error;
  }
}
