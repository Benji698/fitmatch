// Écran provisoire : "Ma vitrine". Sera construit dans une prochaine étape.
// Contenu prévu : la modification de ton profil public : parcours, formules, photos [F-COA-10].
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function MaVitrine() {
  return (
    <EcranProvisoire
      titre="Ma vitrine"
      description="la modification de ton profil public : parcours, formules, photos [F-COA-10]." enTete={false}
    />
  );
}
