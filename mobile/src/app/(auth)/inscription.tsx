// Écran d'inscription [F-CPT-01] (navigation.md §4.1).
// Reçoit le rôle dans l'adresse : /inscription?role=coach ou /inscription?role=client.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { ChampTexte } from '@/components/champ-texte';
import { Ecran } from '@/components/ecran';
import { Texte } from '@/components/texte';
import { supabase } from '@/lib/supabase';
import { couleurs, creux, espaces } from '@/theme/theme';

type RoleInscription = 'client' | 'coach';

export default function Inscription() {
  // Lit le paramètre "role" de l'adresse. Par défaut : client.
  const params = useLocalSearchParams<{ role?: string }>();
  const [role, setRole] = useState<RoleInscription>(params.role === 'coach' ? 'coach' : 'client');

  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [cguAcceptees, setCguAcceptees] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  const creerCompte = async () => {
    setErreur(null);
    if (!prenom.trim() || !nom.trim() || !email.trim()) {
      setErreur('Tous les champs sont obligatoires.');
      return;
    }
    if (motDePasse.length < 8) {
      setErreur('Le mot de passe doit faire au moins 8 caractères.');
      return;
    }
    if (!cguAcceptees) {
      setErreur("Tu dois accepter les conditions d'utilisation.");
      return;
    }
    if (!supabase) {
      setErreur("Le serveur n'est pas encore branché : l'app tourne en mode démo.");
      return;
    }

    setChargement(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password: motDePasse,
      // "data" est rangé avec le compte. Un trigger dans la base s'en sert pour créer
      // la ligne de la table "utilisateur" avec le bon rôle (voir supabase/migrations).
      options: { data: { prenom: prenom.trim(), nom: nom.trim(), role } },
    });
    setChargement(false);

    if (error) {
      setErreur("Impossible de créer le compte. Vérifie l'e-mail ou réessaie plus tard.");
      return;
    }
    router.replace({ pathname: '/verifier-email', params: { email: email.trim(), role } });
  };

  return (
    <Ecran
      enTete
      piedDePage={<Bouton titre="Créer mon compte" onPress={creerCompte} chargement={chargement} />}>
      <Texte variante="titre">{role === 'coach' ? 'Crée ta vitrine de coach' : 'Crée ton compte'}</Texte>

      {/* Permet de changer d'avis sur le rôle sans revenir en arrière. */}
      <Bouton
        titre={role === 'coach' ? 'Je suis plutôt client' : 'Je suis plutôt coach'}
        style="discret"
        onPress={() => setRole(role === 'coach' ? 'client' : 'coach')}
      />

      <ChampTexte libelle="Prénom" value={prenom} onChangeText={setPrenom} autoComplete="given-name" />
      <ChampTexte libelle="Nom" value={nom} onChangeText={setNom} autoComplete="family-name" />
      <ChampTexte
        libelle="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <ChampTexte
        libelle="Mot de passe (8 caractères minimum)"
        value={motDePasse}
        onChangeText={setMotDePasse}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
      />

      {/* Case à cocher faite main : un carré qui se remplit quand on appuie. */}
      <Pressable
        style={styles.ligneCase}
        onPress={() => setCguAcceptees(!cguAcceptees)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: cguAcceptees }}>
        <View style={[styles.case, cguAcceptees ? styles.caseCochee : null]} />
        <Texte variante="petit" style={styles.texteCase}>
          J’accepte les conditions d’utilisation et la politique de confidentialité.
        </Texte>
      </Pressable>
      <Bouton titre="Lire les conditions" style="discret" onPress={() => router.push('/legal/cgu')} />

      {erreur ? <Texte style={styles.erreur}>{erreur}</Texte> : null}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  ligneCase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaces.m,
    minHeight: 44, // zone tactile confortable
  },
  case: {
    width: 24,
    height: 24,
    borderRadius: 7,
    ...creux, // rond ou case vide : creusé dans le fond
  },
  caseCochee: {
    backgroundColor: couleurs.accent,
    boxShadow: 'none', // une fois cochée, la case n'est plus creusée
  },
  texteCase: {
    flex: 1,
  },
  erreur: {
    color: couleurs.erreur,
  },
});
