# FitMatch — Présentation au jury (lundi 7 décembre 2026)

> Fiche de préparation. Ce qui est **À TOI** vient de tes propres recherches (le TP l'exige) :
> je n'ai inventé aucune preuve, aucun chiffre de recherche ni aucune citation.

Site : **https://fitmatch.fr** (mode démo, aucun vrai compte, paiement Stripe en mode test).

---

## 1. Le pitch en 5 temps

| Temps | Ce que tu dis | Statut |
|---|---|---|
| 1. La demande | « Un coach indépendant qui démarre a du mal à se faire connaître près de chez lui : ce sont des créneaux vides. » + **une preuve** (une citation exacte, ou ta courbe Google Trends, ou un concurrent qui fait payer). | **À TOI** : choisis ta meilleure preuve dans `idee.md` (Preuves 1 à 3). |
| 2. Pour qui | Le client cherche gratuitement ; **c'est le coach qui paie**, avec son propre argent (micro-entreprise). On l'atteint dans : … | **À TOI** : 1 ou 2 communautés de coachs où tu as un accès réel. |
| 3. Ce que je livre | Un visiteur peut : comprendre l'offre en 5 secondes, essayer le matching comme un client, laisser son e-mail sur la liste d'attente, s'abonner en mode test. **Mon angle** : … | Livré et en ligne. L'angle (1 phrase) est **À TOI**. |
| 4. Le prix | 9,99 €/mois, sans engagement, **2 mois offerts** au lancement. 101 coachs abonnés = 1 000 €/mois. | Décidé (voir `idee.md`). Commission Stripe à vérifier (flag D2). |
| 5. Ma question à la salle | « Une place de marché démarre vide : les coachs ne paient que s'il y a des clients. Comment feriez-vous venir les 100 premiers coachs ? » | Prêt. |

Durée mesurée : … (**À TOI** : chronomètre-toi au moins une fois à voix haute.)

---

## 2. La démo, pas à pas (sur téléphone ou en 375 px)

Ordre conseillé, environ 2 minutes :

1. **https://fitmatch.fr** : la promesse pour le coach, puis faire défiler jusqu'au prix (9,99 €/mois, 2 mois offerts) et la FAQ.
2. **« Essayer le matching »** : objectif *Me détendre, gérer le stress* → discipline *Conseille-moi* → budget *Jusqu'à 45 €* → Continuer deux fois → **Voir mes coachs**.
   - Astuce : *Conseille-moi* donne plusieurs coachs ; choisir *Yoga* seul n'en donne qu'un.
3. Ouvrir **Léa Martin** : badges vérifiés, onglets Profil / Parcours / Formules / Avis, cœur des favoris.
4. **Contacter** → écrire un message → **Envoyer ma demande** → « Voir mes demandes ».
5. Retour sur https://fitmatch.fr → **« S'abonner pour 9,99 €/mois »** → page Stripe **en mode test** :
   carte de test publiée par Stripe `4242 4242 4242 4242`, une date future, n'importe quel code à 3 chiffres.
   → retour automatique sur la page **Merci**.

Le formulaire de liste d'attente (Formspree) envoie un vrai e-mail : ne le remplis devant le jury qu'avec ton adresse.

---

## 3. Plan B si quelque chose lâche

- **Pas de réseau** : garde des captures d'écran de chaque étape de la démo (dossier `captures/`).
- **Le site ne répond pas** : `npx expo start --web` dans `mobile/`, puis http://localhost:8081.
- **Stripe bloque** : montrer la capture du paiement de test réussi et la page Merci.

---

## 4. Checklist du matin

- [ ] Ouvrir https://fitmatch.fr sur ton téléphone (vrai réseau, pas le Wi-Fi de la maison).
- [ ] Faire la démo complète une fois, chronométrée.
- [ ] Vérifier que la dernière version est en ligne (fond beige, titres à empattements).
- [ ] Remplir les sections **À TOI** de `idee.md` qui servent au pitch : problème, une preuve, l'angle.
- [ ] Préparer la réponse à « Pourquoi payer si j'ai Instagram ? » (elle est déjà dans la FAQ du site).

---

## 5. Points connus (à dire si on te les pose)

- Pas de vrais comptes ni de base de données en ligne : c'est le « Won't » du MVP. Les données de démo sont stockées dans le navigateur.
- Le paiement est en mode test : aucun argent réel. Une vraie activation demanderait un webhook Stripe côté serveur (version 2).
- La vérification des diplômes est manuelle pour l'instant (badge « Diplôme vérifié »).
