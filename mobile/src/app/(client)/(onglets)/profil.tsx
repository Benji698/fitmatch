// Onglet Profil du client [F-CPT-04].
// - Visiteur : invitation à se connecter ou à créer un compte.
// - Connecté : infos du compte, liens utiles et déconnexion.
import { router } from 'expo-router';

import { Bouton } from '@/components/bouton';
import { Carte } from '@/components/carte';
import { Ecran } from '@/components/ecran';
import { EnteteApp } from '@/components/entete-app';
import { EtatVide } from '@/components/etat-vide';
import { Texte } from '@/components/texte';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';

export default function ProfilClient() {
  const { session } = useSession();

  // Mode visiteur : pas de compte, on propose d'en créer un.
  if (!session) {
    return (
      <Ecran>
        <EnteteApp />
        <Texte variante="titre">Profil</Texte>
        <EtatVide
          titre="Tu n'es pas connecté"
          message="Crée un compte pour enregistrer tes coachs favoris, envoyer des demandes et laisser des avis."
          action={{ titre: 'Se connecter', onPress: () => router.push('/connexion') }}
        />
        <Bouton
          titre="Tu es coach ? Crée ta vitrine"
          style="discret"
          onPress={() => router.push({ pathname: '/inscription', params: { role: 'coach' } })}
        />
      </Ecran>
    );
  }

  const seDeconnecter = async () => {
    await supabase?.auth.signOut();
    // La session devient null : l'aiguillage renvoie vers l'accueil visiteur.
    router.replace('/');
  };

  return (
    <Ecran>
      <EnteteApp />
      <Texte variante="titre">Profil</Texte>
      <Carte>
        <Texte variante="corpsGras">{session.user.email}</Texte>
      </Carte>
      <Bouton titre="Paramètres du compte" style="secondaire" onPress={() => router.push('/compte/parametres')} />
      <Bouton titre="Mentions légales" style="discret" onPress={() => router.push('/legal/mentions')} />
      <Bouton titre="Se déconnecter" style="discret" onPress={seDeconnecter} />
    </Ecran>
  );
}
