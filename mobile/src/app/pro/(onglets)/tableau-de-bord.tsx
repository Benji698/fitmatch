// Écran provisoire : "Tableau de bord". Sera construit dans une prochaine étape.
// Contenu prévu : tes vues, contacts et ta note moyenne [F-ESP-01].
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function TableauDeBord() {
  return (
    <EcranProvisoire
      titre="Tableau de bord"
      description="tes vues, contacts et ta note moyenne [F-ESP-01]." enTete={false}
    />
  );
}
