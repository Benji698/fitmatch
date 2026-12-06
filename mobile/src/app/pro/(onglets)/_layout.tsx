// Barre d'onglets du coach, sur iPhone et Android — navigation.md §3.
// Même barre système que le client ((client)/(onglets)/_layout.tsx) : verre liquide sur iPhone.
// Le site web utilise _layout.web.tsx (même dossier).
import { NativeTabs } from 'expo-router/native-tabs';

import { couleurs } from '@/theme/theme';

// Onglet ouvert par défaut quand on arrive « par en dessous » (ex. retour depuis une page
// ouverte directement par son adresse) : sans ça, le routeur prendrait le premier onglet.
export const unstable_settings = {
  anchor: 'tableau-de-bord',
};

export default function OngletsCoach() {
  return (
    <NativeTabs tintColor={couleurs.accentTexte}>
      <NativeTabs.Trigger name="tableau-de-bord">
        <NativeTabs.Trigger.Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} md="bar_chart" />
        <NativeTabs.Trigger.Label>Tableau de bord</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="demandes">
        <NativeTabs.Trigger.Icon sf={{ default: 'bubble.left', selected: 'bubble.left.fill' }} md="chat_bubble" />
        <NativeTabs.Trigger.Label>Demandes</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="vitrine">
        <NativeTabs.Trigger.Icon sf={{ default: 'storefront', selected: 'storefront.fill' }} md="storefront" />
        <NativeTabs.Trigger.Label>Ma vitrine</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profil">
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
        <NativeTabs.Trigger.Label>Profil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
