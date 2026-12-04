// Barre d'onglets du coach — navigation.md §3.
// Même barre flottante en verre que le client (components/barre-onglets.tsx).
import { BarreOnglets, type Onglet } from '@/components/barre-onglets';

const ONGLETS: Onglet[] = [
  { name: 'tableau-de-bord', href: '/pro/tableau-de-bord', libelle: 'Tableau de bord', icone: 'statistiques' },
  { name: 'demandes', href: '/pro/demandes', libelle: 'Demandes', icone: 'demandes' },
  { name: 'vitrine', href: '/pro/vitrine', libelle: 'Ma vitrine', icone: 'vitrine' },
  { name: 'profil', href: '/pro/profil', libelle: 'Profil', icone: 'profil' },
];

// Onglet ouvert par défaut quand on arrive « par en dessous » (ex. retour depuis une page
// ouverte directement par son adresse) : sans ça, le routeur prendrait le dernier onglet.
export const unstable_settings = {
  anchor: 'tableau-de-bord',
};

export default function OngletsCoach() {
  return <BarreOnglets onglets={ONGLETS} />;
}
