# FitMatch — idee.md (TP Hackathon startup)

> Fichier de travail du TP. Les sections marquées **À TOI** sont à remplir avec tes propres recherches
> (le TP demande des preuves trouvées par toi, avec liens et dates).

**FitMatch** : l'app qui met en relation des clients avec des coachs sport et bien-être indépendants
(yoga, pilates, préparation physique, sophrologie…), grâce à un questionnaire de matching.

---

## Trois pistes de départ — À TOI

| Piste | Les gens concernés | Mon accès à eux |
|---|---|---|
| 1. FitMatch : aider les coachs indépendants à trouver des clients | Coachs sport et bien-être | … |
| 2. … | … | … |
| 3. … | … | … |

## Le problème — À TOI

[Qui] a du mal à [faire quoi] quand [dans quelle situation], ce qui lui coûte [du temps, de l'argent, du stress].

> Piste : « Un coach indépendant qui démarre a du mal à se faire connaître de clients près de chez lui,
> ce qui lui coûte des créneaux vides et des mois de revenus faibles. »
> (Ne pas écrire « appli » ni « plateforme » dans cette phrase : c'est déjà la solution.)

## Preuve 1 — Ils se plaignent — À TOI

Cinq citations exactes (Reddit, X, forums, avis à 1 ou 2 étoiles), dont au moins trois sur le même problème.

| Ce que dit la personne | Où (lien) | Date | Votes / réponses | Ce qu'elle fait aujourd'hui |
|---|---|---|---|---|
| | | | | |

## Preuve 2 — Ils cherchent — À TOI

Google Trends, France, 5 dernières années. Termes comparés, forme de la courbe, une recherche associée en hausse, capture, conclusion en deux lignes.

## Preuve 3 — Ils paient déjà — À TOI

Trois concurrents, dont la « débrouille » (ex. : bouche-à-oreille, page Instagram, annuaires, plateformes de réservation).

| Concurrent | Type (direct / indirect / débrouille) | Prix affiché | Reproche principal | Lien, date |
|---|---|---|---|---|
| | | | | |

**Mon angle** (en une phrase) : …

## Mon audience — À TOI

- Contacts qui ont le problème : …
- Communautés où sont les coachs : …
- Publication LinkedIn du jour 1 (texte + lien) : …

## Retours des autres — À TOI

| Personne | Ce qu'elle a compris | Objection | Fait ou opinion |
|---|---|---|---|

Décision (garder / ajuster / changer) : …

## Ce que l'IA m'a apporté — À TOI

Une raison d'échec, un angle, une affirmation vérifiée (verdict + source).

---

## MVP (méthode MoSCoW) — décidé le 4 décembre 2026

| Catégorie | Fonctionnalité |
|---|---|
| **Must** — indispensable | La page d'accueil qui s'adresse aux coachs, avec la liste d'attente |
| **Must** | Le matching client : questionnaire puis coachs classés par compatibilité |
| **Must** | La fiche coach (vitrine) |
| **Must** | Le paiement de l'abonnement coach, en mode test (Stripe) |
| **Should** — important | Les favoris, la demande de contact |
| **Could** — confort | Les filtres de recherche |
| **Won't** — pas cette fois | De vrais comptes utilisateurs et la base de données en ligne (Supabase) |
| **Won't** | La messagerie entre client et coach |
| **Won't** | L'app native publiée sur l'App Store et le Play Store |
| **Won't** | La vérification automatique des diplômes |

**Lundi prochain, un visiteur doit pouvoir** : comprendre en cinq secondes ce que FitMatch apporte à un coach,
essayer le matching comme le ferait un client, laisser son e-mail sur la liste d'attente, et souscrire
l'abonnement coach en mode test.

## Qui paie, combien — décidé le 4 décembre 2026

| Question | Réponse |
|---|---|
| Qui utilise ? | Les clients (gratuit) cherchent un coach ; les coachs reçoivent des demandes. |
| Qui sort sa carte ? | **Le coach.** Ce n'est pas la même personne que l'utilisateur client. |
| Avec quel argent ? | Le sien : la plupart des coachs sont indépendants (micro-entreprise). |
| Modèle | **Abonnement mensuel**, sans engagement. |
| Prix | **9,99 € par mois.** |
| Offre de lancement | **2 mois offerts** : un coach ne paie pas tant que l'app ne lui apporte pas de visibilité. |

**Le calcul** (objectif 1 000 € de chiffre d'affaires par mois, conversion supposée de 2 %) :

- Clients : 1 000 ÷ 9,99 = 100,1 → **101 coachs abonnés**.
- Visiteurs : 101 × 50 = **5 050 visiteurs coachs** sur la page.
- Commission Stripe (≈ 1,5 % + 0,25 € par paiement, **à vérifier sur stripe.com/fr/pricing**, flag D2 du jour 3) :
  il reste ≈ 9,59 € par coach et par mois.

FLAG-A1-5050

**Ce que le calcul apprend** : la difficulté d'une place de marché, c'est qu'il faut deux publics.
Les coachs ne paieront que s'il y a des clients, et les clients ne viendront que s'il y a des coachs.
D'où les 2 mois offerts : remplir d'abord l'app de coachs, pour attirer les clients, puis encaisser.

**Ce qu'on dit dans le pitch** : la page d'accueil parle au coach, puisque c'est lui qui paie.
La démo du matching lui montre ce que voient ses futurs clients.

## Présentation de mardi (trame en 5 temps) — À TOI

1. La demande (une preuve)
2. Pour qui (qui paie, où les atteindre)
3. Ce que je livre (ce qu'un visiteur pourra faire lundi, mon angle)
4. Le prix (9,99 €/mois, 2 mois offerts, pourquoi)
5. Ma question à la salle (mon point faible : la place de marché qui démarre vide)

Durée mesurée : …
