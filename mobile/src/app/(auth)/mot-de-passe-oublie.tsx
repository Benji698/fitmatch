// Écran "Mot de passe oublié" [F-CPT-03] : envoie un e-mail de réinitialisation.
import { useState } from 'react';

import { Bouton } from '@/components/bouton';
import { ChampTexte } from '@/components/champ-texte';
import { Ecran } from '@/components/ecran';
import { Texte } from '@/components/texte';
import { supabase } from '@/lib/supabase';

export default function MotDePasseOublie() {
  const [email, setEmail] = useState('');
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);

  const envoyer = async () => {
    if (!email.trim() || !supabase) return;
    setChargement(true);
    await supabase.auth.resetPasswordForEmail(email.trim());
    setChargement(false);
    // On affiche le même message que l'e-mail existe ou non :
    // ça évite de révéler quels e-mails ont un compte.
    setEnvoye(true);
  };

  return (
    <Ecran
      enTete
      piedDePage={<Bouton titre="Envoyer le lien" onPress={envoyer} chargement={chargement} />}>
      <Texte variante="titre">Mot de passe oublié</Texte>
      <Texte variante="secondaire">Indique ton e-mail, on t’envoie un lien pour en choisir un nouveau.</Texte>
      <ChampTexte
        libelle="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      {envoye ? (
        <Texte variante="petit">Si un compte existe avec cet e-mail, le lien vient d’être envoyé.</Texte>
      ) : null}
    </Ecran>
  );
}
