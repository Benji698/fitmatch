// Écran provisoire : "Paramètres". Sera construit dans une prochaine étape.
// Contenu prévu : tes infos personnelles, le mot de passe et la suppression du compte [F-CPT-05].
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function Parametres() {
  return (
    <EcranProvisoire
      titre="Paramètres"
      description="tes infos personnelles, le mot de passe et la suppression du compte [F-CPT-05]."
    />
  );
}
