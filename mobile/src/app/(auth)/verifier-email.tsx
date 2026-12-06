// Écran "Vérifie ton e-mail" [F-CPT-02], affiché juste après l'inscription.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Bouton } from '@/components/bouton';
import { Ecran } from '@/components/ecran';
import { Texte } from '@/components/texte';
import { supabase } from '@/lib/supabase';

// Délai minimum entre deux renvois d'e-mail (navigation.md : une fois par minute au maximum).
const DELAI_RENVOI_MS = 60_000;

export default function VerifierEmail() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const [dernierEnvoi, setDernierEnvoi] = useState(0); // date du dernier renvoi, en millisecondes
  const [message, setMessage] = useState<string | null>(null);

  const renvoyer = async () => {
    if (!supabase || !email) return;
    if (Date.now() - dernierEnvoi < DELAI_RENVOI_MS) {
      setMessage('Patiente une minute avant de renvoyer un e-mail.');
      return;
    }
    await supabase.auth.resend({ type: 'signup', email });
    setDernierEnvoi(Date.now());
    setMessage('E-mail renvoyé.');
  };

  return (
    <Ecran
      enTete
      piedDePage={
        <>
          <Bouton titre="Renvoyer l'e-mail" onPress={renvoyer} style="secondaire" />
          <Bouton titre="J’ai validé, me connecter" style="discret" onPress={() => router.replace('/connexion')} />
        </>
      }>
      <Texte variante="titre">Vérifie ta boîte mail</Texte>
      <Texte variante="secondaire">
        Un lien de confirmation t’a été envoyé{email ? ` à ${email}` : ''}. Clique dessus pour activer ton compte.
      </Texte>
      {message ? <Texte variante="petit">{message}</Texte> : null}
    </Ecran>
  );
}
