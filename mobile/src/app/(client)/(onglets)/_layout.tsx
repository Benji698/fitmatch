// Barre d'onglets du client (et du visiteur non connecté) — navigation.md §3.
// Ordre voulu : Explorer, Favoris, Accueil au centre, Demandes, Profil.
// La barre elle-même (barre plate collée en bas) est dessinée dans components/barre-onglets.tsx.
// Chaque onglet correspond à un fichier du dossier : name="accueil" -> accueil.tsx.
import { BarreOnglets, type Onglet } from '@/components/barre-onglets';

// Liste définie hors du composant : elle n'est pas recréée à chaque affichage.
const ONGLETS: Onglet[] = [
  { name: 'explorer', href: '/explorer', libelle: 'Explorer', icone: 'recherche' },
  { name: 'favoris', href: '/favoris', libelle: 'Favoris', icone: 'favori' },
  { name: 'accueil', href: '/accueil', libelle: 'Accueil', icone: 'accueil' },
  { name: 'demandes', href: '/demandes', libelle: 'Demandes', icone: 'demandes' },
  { name: 'profil', href: '/profil', libelle: 'Profil', icone: 'profil' },
];

// Onglet ouvert par défaut quand on arrive « par en dessous » (ex. retour depuis une page
// ouverte directement par son adresse) : sans ça, le routeur prendrait le dernier onglet.
export const unstable_settings = {
  anchor: 'accueil',
};

export default function OngletsClient() {
  return <BarreOnglets onglets={ONGLETS} />;
}
