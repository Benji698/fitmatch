// Connexion à Supabase, notre serveur (base de données PostgreSQL + comptes + fichiers).
//
// Cette ligne rend "localStorage" disponible sur téléphone (voir stockage-local.ts).
// Supabase s'en sert pour garder la session : on reste connecté après avoir fermé l'app.
import '@/lib/stockage-local';

import { createClient } from '@supabase/supabase-js';

// Les adresses et clés viennent du fichier .env (voir .env.example).
// Le préfixe EXPO_PUBLIC_ rend la variable lisible par l'app.
// ⚠️ On n'y met QUE la clé publique : la sécurité est assurée par les règles RLS de la base.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const clePublique = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Tant que Supabase n'est pas configuré, on exporte "null" : l'app fonctionne
// quand même en mode visiteur avec des données de démonstration.
export const supabase =
  url && clePublique
    ? createClient(url, clePublique, {
        auth: {
          storage: localStorage, // où garder la session (voir l'import plus haut)
          autoRefreshToken: true, // renouvelle la session avant qu'elle expire
          persistSession: true, // garde la session entre deux ouvertures de l'app
          detectSessionInUrl: false, // utile seulement sur le web, pas dans l'app
        },
      })
    : null;

export const supabaseConfigure = supabase !== null;
