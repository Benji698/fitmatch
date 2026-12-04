// Abonnement des coachs : FitMatch Pro à 9,99 € par mois (TP hackathon, jour 3).
// Le paiement se fait sur une page hébergée par Stripe (un « lien de paiement ») :
// pas de serveur à nous, pas de numéro de carte qui passe par notre site.

// Lien de paiement Stripe, en environnement de TEST : aucun vrai prélèvement.
// Ce n'est PAS un secret : il est fait pour être partagé et visible dans la page.
// (La clé secrète sk_… ne doit, elle, jamais apparaître dans le code.)
export const LIEN_PAIEMENT_STRIPE = 'https://buy.stripe.com/test_4gM6oH93JbDi4Xl1H86Vq02';
