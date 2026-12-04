// Version web de premiere-ouverture.ts : même rôle, mais avec le localStorage du navigateur.
const CLE = 'bienvenue-vue';

export function bienvenueDejaVue(): boolean {
  // "typeof window" protège le cas où le code tourne sur un serveur (pas de navigateur).
  return typeof window !== 'undefined' && window.localStorage.getItem(CLE) === 'oui';
}

export function marquerBienvenueVue(): void {
  if (typeof window !== 'undefined') window.localStorage.setItem(CLE, 'oui');
}
