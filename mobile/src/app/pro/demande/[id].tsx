// Écran provisoire : "Demande reçue". Sera construit dans une prochaine étape.
// Contenu prévu : le détail d'une demande client et les boutons accepter / refuser.
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function DetailDemandeRecue() {
  return (
    <EcranProvisoire
      titre="Demande reçue"
      description="le détail d'une demande client et les boutons accepter / refuser."
    />
  );
}
