// Écran provisoire : "Filtres". Sera construit dans une prochaine étape.
// Contenu prévu : prix, lieu, public, coachs vérifiés uniquement [F-CLI-03].
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function Filtres() {
  return (
    <EcranProvisoire
      titre="Filtres"
      description="prix, lieu, public, coachs vérifiés uniquement [F-CLI-03]."
    />
  );
}
