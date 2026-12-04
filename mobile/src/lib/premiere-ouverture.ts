// Retient si l'utilisateur a déjà vu l'écran de bienvenue.
// navigation.md §2 : l'écran de bienvenue ne s'affiche qu'à la toute première ouverture.
//
// "kv-store" est un petit stockage clé -> valeur fourni par expo-sqlite,
// qui reste sur le téléphone même quand on ferme l'app.
import Storage from 'expo-sqlite/kv-store';

const CLE = 'bienvenue-vue';

export function bienvenueDejaVue(): boolean {
  // Version "Sync" (synchrone) : la réponse est immédiate, pas besoin d'attendre.
  return Storage.getItemSync(CLE) === 'oui';
}

export function marquerBienvenueVue(): void {
  Storage.setItemSync(CLE, 'oui');
}
