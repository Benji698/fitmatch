// Écran de connexion [F-CPT-03] (navigation.md §4.1).
import { router } from 'expo-router';
import { useState } from 'react';

import { Bouton } from '@/components/bouton';
import { ChampTexte } from '@/components/champ-texte';
import { Ecran } from '@/components/ecran';
import { Texte } from '@/components/texte';
import { supabase } from '@/lib/supabase';

export default function Connexion() {
  // Ce que la personne tape dans les champs.
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  // Message d'erreur à afficher (null = pas d'erreur).
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  const seConnecter = async () => {
    setErreur(null);

    // Vérifications simples avant d'appeler le serveur.
    if (!email.trim() || !motDePasse) {
      setErreur('Renseigne ton e-mail et ton mot de passe.');
      return;
    }
    if (!supabase) {
      setErreur("Le serveur n'est pas encore branché : l'app tourne en mode démo.");
      return;
    }

    setChargement(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: motDePasse });
    setChargement(false);

    if (error) {
      // Message volontairement vague : on ne dit pas si c'est l'e-mail ou le mot de passe qui est faux.
      setErreur('E-mail ou mot de passe incorrect.');
      return;
    }
    // Connecté : on repasse par l'aiguillage, qui envoie vers les onglets du bon rôle.
    router.replace('/');
  };

  return (
    <Ecran
      enTete
      piedDePage={
        <>
          <Bouton titre="Se connecter" onPress={seConnecter} chargement={chargement} />
          <Bouton
            titre="Créer un compte"
            style="discret"
            onPress={() => router.push({ pathname: '/inscription', params: { role: 'client' } })}
          />
        </>
      }>
      <Texte variante="titre">Content de te revoir</Texte>
      <ChampTexte
        libelle="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <ChampTexte
        libelle="Mot de passe"
        value={motDePasse}
        onChangeText={setMotDePasse}
        secureTextEntry // cache les caractères tapés
        autoComplete="current-password"
        textContentType="password"
        erreur={erreur ?? undefined}
      />
      <Bouton titre="Mot de passe oublié ?" style="discret" onPress={() => router.push('/mot-de-passe-oublie')} />
    </Ecran>
  );
}
