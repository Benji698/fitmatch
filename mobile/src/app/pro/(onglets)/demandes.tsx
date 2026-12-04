// Écran provisoire : "Demandes reçues". Sera construit dans une prochaine étape.
// Contenu prévu : les demandes des clients, à accepter ou refuser [F-ESP-02].
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function DemandesCoach() {
  return (
    <EcranProvisoire
      titre="Demandes reçues"
      description="les demandes des clients, à accepter ou refuser [F-ESP-02]." enTete={false}
    />
  );
}
