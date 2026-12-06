// Barre d'onglets du client (et du visiteur non connecté), sur iPhone et Android — navigation.md §3.
// Ordre voulu : Explorer, Favoris, Accueil au centre, Demandes, Profil.
//
// On utilise la VRAIE barre d'onglets du système (NativeTabs) :
// - sur iPhone (iOS 26), c'est la barre en « verre liquide » : une pilule qui flotte en bas,
//   et une loupe de verre qui glisse vers l'onglet touché en grossissant son icône ;
// - sur Android, c'est la barre Material de Google.
// Le site web n'a pas cette barre système : il utilise _layout.web.tsx (même dossier).
//
// Chaque onglet correspond à un fichier du dossier : name="accueil" -> accueil.tsx.
import { NativeTabs } from 'expo-router/native-tabs';

import { couleurs } from '@/theme/theme';

// Onglet ouvert par défaut quand on arrive « par en dessous » (ex. retour depuis une page
// ouverte directement par son adresse) : sans ça, le routeur prendrait le premier onglet.
export const unstable_settings = {
  anchor: 'accueil',
};

export default function OngletsClient() {
  return (
    // tintColor : couleur de l'onglet actif (icône et nom) -> terre cuite foncée, lisible sur la barre claire.
    <NativeTabs tintColor={couleurs.accentTexte}>
      {/* sf = icône Apple (SF Symbols), md = icône Android (Material). */}
      {/* "selected" : icône pleine quand l'onglet est actif, comme dans la vidéo de référence. */}
      <NativeTabs.Trigger name="explorer">
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
        <NativeTabs.Trigger.Label>Explorer</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="favoris">
        <NativeTabs.Trigger.Icon sf={{ default: 'heart', selected: 'heart.fill' }} md="favorite" />
        <NativeTabs.Trigger.Label>Favoris</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="accueil">
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="demandes">
        <NativeTabs.Trigger.Icon sf={{ default: 'bubble.left', selected: 'bubble.left.fill' }} md="chat_bubble" />
        <NativeTabs.Trigger.Label>Demandes</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profil">
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
        <NativeTabs.Trigger.Label>Profil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
