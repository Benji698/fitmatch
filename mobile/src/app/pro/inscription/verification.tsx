// Écran provisoire : "Vérification". Sera construit dans une prochaine étape.
// Contenu prévu : étape 4 sur 4 : téléphone, SIRET facultatif, déclaration sur l'honneur [F-COA-12].
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function InscriptionVerification() {
  return (
    <EcranProvisoire
      titre="Vérification"
      description="étape 4 sur 4 : téléphone, SIRET facultatif, déclaration sur l'honneur [F-COA-12]."
    />
  );
}
