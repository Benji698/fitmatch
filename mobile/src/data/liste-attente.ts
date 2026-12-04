// Liste d'attente des coachs (TP hackathon, jour 2 chapitre 16).
// Notre site n'a pas de serveur pour enregistrer les e-mails : on les envoie à Formspree,
// un service qui les stocke pour nous et nous prévient par e-mail à chaque inscription.

// Adresse de notre formulaire Formspree. Ce n'est PAS un secret :
// elle est forcément visible dans la page, puisque le navigateur du visiteur l'appelle.
const ADRESSE_FORMSPREE = 'https://formspree.io/f/xoewarre';

// Adresse affichée dans la mention RGPD, pour demander la suppression de son e-mail.
export const EMAIL_CONTACT = 'benji.jourdan69@gmail.com';

// Vérification simple du format : du texte, un @, du texte, un point, du texte.
// Le vrai contrôle (l'adresse existe-t-elle ?) n'est pas possible sans envoyer un e-mail.
const FORMAT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailValide(email: string): boolean {
  return FORMAT_EMAIL.test(email.trim());
}

// Envoie l'e-mail à Formspree. Renvoie true si l'inscription est bien enregistrée.
export async function inscrireListeAttente(email: string): Promise<boolean> {
  try {
    const reponse = await fetch(ADRESSE_FORMSPREE, {
      method: 'POST', // les données partent dans le corps de la requête, pas dans l'adresse
      headers: {
        'Content-Type': 'application/json', // on envoie du JSON…
        Accept: 'application/json', // …et on veut une réponse JSON (sinon Formspree renvoie une page web)
      },
      // "_subject" : l'objet de l'e-mail de notification que Formspree nous envoie.
      body: JSON.stringify({ email: email.trim(), _subject: 'Nouveau coach sur la liste d’attente FitMatch' }),
    });
    // reponse.ok vaut true pour un code HTTP 200 à 299 (succès).
    return reponse.ok;
  } catch {
    // Pas de réseau, ou Formspree injoignable.
    return false;
  }
}
