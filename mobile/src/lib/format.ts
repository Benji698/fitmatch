// Mise en forme des nombres "à la française" : 4,9 au lieu de 4.9, 45 € au lieu de 45€.
// Les formateurs Intl sont créés une seule fois ici (les créer coûte cher),
// puis réutilisés partout (règle js-hoist-intl).

const formatNote = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const formatPrix = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0, // pas de centimes : 45 €
});

// 4.85 -> "4,9"
export function note(valeur: number): string {
  return formatNote.format(valeur);
}

// 45 -> "45 €"
export function prix(valeur: number): string {
  return formatPrix.format(valeur);
}

// 60 -> "1 h", 45 -> "45 min", 75 -> "1 h 15"
export function duree(minutes: number): string {
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  if (heures === 0) return `${reste} min`;
  return reste === 0 ? `${heures} h` : `${heures} h ${reste}`;
}

// Dates "à la française". Exemple : "12 déc." et "mar. 16 déc. à 18:00".
const formatDateCourte = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const formatJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const formatHeure = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });

// "2026-12-12T10:00:00Z" -> "12 déc."
export function dateCourte(iso: string): string {
  return formatDateCourte.format(new Date(iso));
}

// "2026-12-16T17:00:00Z" -> "mar. 16 déc. à 18:00" (heure locale du téléphone)
export function dateHeure(iso: string): string {
  const date = new Date(iso);
  return `${formatJour.format(date)} à ${formatHeure.format(date)}`;
}

// Repère chaque paire de chiffres suivie d'un autre chiffre (créée une seule fois, règle js-hoist-regexp).
const PAIRES = /(\d{2})(?=\d)/g;

// Numéro international français -> format lisible : "+33612345678" -> "06 12 34 56 78".
// Les numéros étrangers sont laissés tels quels.
export function telephone(numero: string): string {
  if (!numero.startsWith('+33') || numero.length !== 12) return numero;
  const national = `0${numero.slice(3)}`; // "0612345678"
  return national.replace(PAIRES, '$1 ');
}
