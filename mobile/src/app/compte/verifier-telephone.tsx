// Écran provisoire : "Vérifier mon téléphone". Sera construit dans une prochaine étape.
// Contenu prévu : la saisie du code reçu par SMS [F-COA-12].
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function VerifierTelephone() {
  return (
    <EcranProvisoire
      titre="Vérifier mon téléphone"
      description="la saisie du code reçu par SMS [F-COA-12]."
    />
  );
}
