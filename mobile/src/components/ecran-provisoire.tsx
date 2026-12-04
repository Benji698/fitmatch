// Écran temporaire, utilisé pour les pages pas encore construites.
// Il affiche le nom de l'écran et ce qu'il contiendra, pour pouvoir
// naviguer dans toute l'app dès maintenant. Chaque écran provisoire sera remplacé un par un.
import { Stack } from 'expo-router';

import { Ecran } from '@/components/ecran';
import { EtatVide } from '@/components/etat-vide';

type Props = {
  titre: string;
  description: string; // ce que l'écran fera une fois terminé
  enTete?: boolean; // voir le composant Ecran
};

export function EcranProvisoire({ titre, description, enTete = true }: Props) {
  return (
    <Ecran enTete={enTete}>
      {/* Stack.Screen ici sert juste à écrire le titre dans la barre du haut. */}
      {enTete ? <Stack.Screen options={{ title: titre }} /> : null}
      <EtatVide titre={titre} message={`Bientôt ici : ${description}`} />
    </Ecran>
  );
}
