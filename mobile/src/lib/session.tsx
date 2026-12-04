// Gestion de la session : qui est connecté, et avec quel rôle (client, coach ou admin).
//
// On utilise un "Context" React : une valeur partagée par tous les écrans,
// sans devoir la passer d'un composant à l'autre. Chaque écran lit la session
// avec le hook useSession().
import type { Session } from '@supabase/supabase-js';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

export type Role = 'client' | 'coach' | 'admin';

type EtatSession = {
  session: Session | null; // null = personne n'est connecté (mode visiteur)
  role: Role | null;
  chargement: boolean; // vrai tant qu'on ne sait pas encore si quelqu'un est connecté
};

const SessionContext = createContext<EtatSession>({ session: null, role: null, chargement: true });

// Va chercher le rôle de l'utilisateur dans la table "utilisateur" (voir le MCD).
async function lireRole(idUtilisateur: string): Promise<Role | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('utilisateur')
    .select('role')
    .eq('id_utilisateur', idUtilisateur)
    .single(); // on attend exactement une ligne
  if (error) return null;
  return data.role as Role;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  // Si Supabase n'est pas configuré, on sait tout de suite qu'on est visiteur :
  // "chargement" démarre donc à false dans ce cas.
  const [etat, setEtat] = useState<EtatSession>({
    session: null,
    role: null,
    chargement: supabase !== null,
  });

  useEffect(() => {
    if (!supabase) return;

    // Met à jour l'état à partir d'une session (ou de son absence).
    const appliquer = async (session: Session | null) => {
      const role = session ? await lireRole(session.user.id) : null;
      setEtat({ session, role, chargement: false });
    };

    // 1. Au démarrage : y a-t-il une session enregistrée sur le téléphone ?
    supabase.auth.getSession().then(({ data }) => appliquer(data.session));

    // 2. Ensuite : on écoute chaque connexion ou déconnexion.
    const { data } = supabase.auth.onAuthStateChange((_evenement, session) => {
      appliquer(session);
    });

    // Quand le composant disparaît, on arrête d'écouter (évite les fuites de mémoire).
    return () => data.subscription.unsubscribe();
  }, []);

  return <SessionContext value={etat}>{children}</SessionContext>;
}

// Hook à utiliser dans les écrans : const { session, role } = useSession();
export function useSession() {
  // "use" est la nouvelle façon (React 19) de lire un Context.
  return use(SessionContext);
}
