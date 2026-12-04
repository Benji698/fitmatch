// Aiguillage au lancement (navigation.md §2). Cet écran n'affiche rien :
// il redirige tout de suite vers le bon endroit.
import { Redirect } from 'expo-router';

import { bienvenueDejaVue } from '@/lib/premiere-ouverture';
import { useSession } from '@/lib/session';

export default function Aiguillage() {
  const { role } = useSession();

  // 1. Toute première ouverture : écran de bienvenue.
  if (!bienvenueDejaVue()) return <Redirect href="/bienvenue" />;

  // 2. Coach connecté : ses onglets à lui.
  if (role === 'coach') return <Redirect href="/pro/tableau-de-bord" />;

  // 3. Sinon (client connecté OU visiteur) : l'accueil client.
  //    Un visiteur peut tout parcourir ; le compte n'est demandé qu'au moment d'agir.
  return <Redirect href="/accueil" />;
}
