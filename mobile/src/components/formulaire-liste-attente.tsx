// Formulaire de la liste d'attente : un seul champ (l'e-mail), un bouton, la mention RGPD.
// RGPD « minimum » : on ne demande QUE l'e-mail, et on dit à quoi il sert avant l'envoi.
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Bouton } from '@/components/bouton';
import { Texte } from '@/components/texte';
import { EMAIL_CONTACT, emailValide, inscrireListeAttente } from '@/data/liste-attente';
import { arrondis, couleurs, espaces, polices, relief, tailles } from '@/theme/theme';

// Les 4 états possibles du formulaire.
type Etat = 'saisie' | 'envoi' | 'inscrit' | 'echec';

export function FormulaireListeAttente() {
  const [email, setEmail] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [etat, setEtat] = useState<Etat>('saisie');

  async function envoyer() {
    // On vérifie le format avant d'envoyer, pour afficher l'erreur à côté du champ.
    if (!emailValide(email)) {
      setErreur('Entre une adresse e-mail valide, par exemple prenom@exemple.fr');
      return;
    }
    setErreur(null);
    setEtat('envoi');
    const reussi = await inscrireListeAttente(email);
    setEtat(reussi ? 'inscrit' : 'echec');
  }

  // Une fois inscrit, le formulaire laisse la place à un message de confirmation.
  if (etat === 'inscrit') {
    return (
      <View style={styles.confirmation} accessibilityLiveRegion="polite">
        <Texte variante="corpsGras">C’est noté, tu es sur la liste.</Texte>
        <Texte variante="secondaire">
          Tu seras prévenu en premier au lancement, avec tes 2 mois offerts.
        </Texte>
      </View>
    );
  }

  return (
    <View style={styles.bloc}>
      <TextInput
        value={email}
        onChangeText={(texte) => {
          setEmail(texte);
          if (erreur) setErreur(null); // l'erreur disparaît dès qu'on corrige
        }}
        onSubmitEditing={envoyer} // la touche Entrée envoie aussi le formulaire
        placeholder="prenom@exemple.fr"
        placeholderTextColor={couleurs.texteDiscret}
        accessibilityLabel="Ton adresse e-mail"
        keyboardType="email-address" // clavier avec le @ sur téléphone
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        inputMode="email"
        selectionColor={couleurs.accentTexte}
        style={[styles.champ, erreur ? styles.champErreur : null]}
      />
      {erreur ? (
        <Texte variante="petit" style={styles.erreur}>
          {erreur}
        </Texte>
      ) : null}

      <Bouton titre="Rejoindre la liste d’attente" onPress={envoyer} chargement={etat === 'envoi'} />

      {etat === 'echec' ? (
        <Texte variante="petit" style={styles.erreur}>
          L’inscription n’est pas passée. Vérifie ta connexion puis réessaie.
        </Texte>
      ) : null}

      {/* Mention d'information RGPD : à quoi sert l'e-mail, qui le garde, comment le faire supprimer. */}
      <Texte variante="legende" style={styles.mention}>
        {`Ton e-mail sert uniquement à te prévenir du lancement de FitMatch. Il est conservé par Formspree, notre prestataire, et n’est transmis à personne. Pour le faire supprimer : ${EMAIL_CONTACT}.`}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    gap: espaces.m,
  },
  champ: {
    height: 52,
    paddingHorizontal: espaces.l,
    borderRadius: arrondis.bouton,
    backgroundColor: couleurs.fondPanneau,
    ...relief, // surface en relief (ombre douce + reflet)
    fontFamily: polices.normal,
    fontSize: tailles.corps, // 16 px : sous cette taille, l'iPhone zoome sur le champ
    color: couleurs.texte,
  },
  champErreur: {
    borderWidth: 1.5,
    borderColor: couleurs.erreur,
  },
  erreur: {
    color: couleurs.erreur,
  },
  mention: {
    lineHeight: 18,
    color: couleurs.texteSecondaire,
  },
  confirmation: {
    gap: espaces.xs,
    padding: espaces.l,
    borderRadius: arrondis.champ,
    backgroundColor: couleurs.succesFond,
  },
});
