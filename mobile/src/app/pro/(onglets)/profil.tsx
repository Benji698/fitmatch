// Écran provisoire : "Profil". Sera construit dans une prochaine étape.
// Contenu prévu : ton compte, ta vérification et la déconnexion.
import { EcranProvisoire } from '@/components/ecran-provisoire';

export default function ProfilCoach() {
  return (
    <EcranProvisoire
      titre="Profil"
      description="ton compte, ta vérification et la déconnexion." enTete={false}
    />
  );
}
