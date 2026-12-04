# FitMatch — Navigation, écrans et boutons

> Version 0.1 — 4 décembre 2026
> Documents liés : [Cahier des charges](cahier-des-charges.md) · [MCD](mcd.md) · [Maquettes](https://claude.ai/artifact/AdzMMpYKLPiR7T7ZtCSJHS)

**Règle d'or : un écran ou un bouton qui n'est pas dans ce document n'est pas codé.** Pour en ajouter un, on met d'abord ce fichier à jour.

Les codes entre crochets (`F-CLI-01`…) renvoient aux exigences du cahier des charges.

---

## 1. Principes

1. **L'app sert d'abord à trouver un coach.** On arrive sur l'accueil client, sans compte obligatoire.
2. **Le compte n'est demandé qu'au moment d'agir** : envoyer une demande, ajouter un favori, laisser un avis. Après la connexion, on revient exactement là où on était.
3. **Devenir coach est un parcours secondaire.** Il est visible (écran de bienvenue, onglet Profil) mais ne gêne pas le client.
4. **Tout le monde peut créer un compte coach, mais pas publier une vitrine.** Une vitrine ne devient visible qu'après les contrôles de confiance (§5).
5. **Un compte = un rôle en V1** (client, coach ou admin). Un client qui devient coach garde le même compte, mais son interface passe en mode coach (§7, point 1).

## 2. Première ouverture

```mermaid
flowchart TD
    A[Ouverture de l'app] --> B{Première fois ?}
    B -- oui --> C[Bienvenue]
    B -- non --> D{Connecté ?}
    C -- "Trouver mon coach" --> E[Accueil client, mode visiteur]
    C -- "Tu es coach ? Crée ta vitrine" --> F[Inscription, rôle coach]
    C -- "J'ai déjà un compte" --> G[Connexion]
    D -- non --> E
    D -- "oui, client" --> H[Onglets client]
    D -- "oui, coach" --> I[Onglets coach]
    G --> D
    F --> J[Vérifier l'e-mail] --> K[Inscription coach, étapes 1 à 4]
```

Un lien web partagé par un coach (`fitmatch.fr/coach/<slug>`) ouvre directement **sa vitrine**, dans l'app si elle est installée, sinon sur le site web [F-WEB-01].

## 3. Arborescence

Les noms de fichiers correspondent à la structure **Expo Router** (dossier `app/`). Un dossier entre parenthèses regroupe des écrans sans changer l'adresse.

```
app/
├── _layout.tsx                     Racine : thème, police, session Supabase
├── index.tsx                       Aiguillage : bienvenue, onglets client ou onglets coach
├── bienvenue.tsx
│
├── (auth)/                         Compte
│   ├── connexion.tsx
│   ├── inscription.tsx             Reçoit le rôle (client ou coach) en paramètre
│   ├── mot-de-passe-oublie.tsx
│   └── verifier-email.tsx
│
├── (client)/(onglets)/             Barre d'onglets du client et du visiteur
│   ├── accueil.tsx
│   ├── explorer.tsx
│   ├── favoris.tsx
│   ├── demandes.tsx
│   └── profil.tsx
│
├── coach/[slug].tsx                Vitrine publique d'un coach
├── demande/nouvelle/[coachId].tsx  Envoyer une demande de contact
├── demande/[id].tsx                Détail d'une demande (côté client)
├── avis/nouveau/[demandeId].tsx    Rédiger un avis
├── matching/index.tsx              Questionnaire (5 questions)
├── matching/resultats.tsx
├── filtres.tsx                     Fenêtre modale des filtres
├── signaler.tsx                    Fenêtre modale de signalement
├── notifications.tsx
│
├── pro/(onglets)/                  Barre d’onglets du coach (adresses en /pro/… pour ne pas se confondre avec le client)
│   ├── tableau-de-bord.tsx
│   ├── demandes.tsx
│   ├── vitrine.tsx
│   └── profil.tsx
│
├── pro/inscription/                Parcours d'inscription coach
│   ├── domaine.tsx                 Étape 1
│   ├── parcours.tsx                Étape 2
│   ├── expertise.tsx               Étape 3
│   └── verification.tsx            Étape 4 : téléphone, SIRET, justificatifs
├── pro/demande/[id].tsx            Détail d'une demande reçue
├── pro/vitrine/apercu.tsx          La vitrine telle que la voit un client
├── pro/vitrine/formation.tsx       Ajouter ou modifier une formation
├── pro/vitrine/experience.tsx      Ajouter ou modifier une expérience
├── pro/vitrine/formule.tsx         Ajouter ou modifier une formule
├── pro/vitrine/galerie.tsx
│
├── compte/parametres.tsx           Infos perso, mot de passe, suppression du compte
├── compte/verifier-telephone.tsx
└── legal/[page].tsx                Mentions légales, confidentialité, CGU
```

Le **back-office admin** est une application web séparée (§6).

## 4. Écrans en détail

Légende : **→** = va vers un écran · **⟳** = action sur place · 🔒 = demande d'être connecté (sinon → Connexion, puis retour ici)

### 4.1 Hors connexion

**Bienvenue** — `bienvenue.tsx` — affichée seulement à la première ouverture
| Élément | Action |
|---|---|
| Logo, phrase d'accroche, visuel | — |
| Bouton principal « Trouver mon coach » | → Accueil client (visiteur) |
| Lien « Tu es coach ? Crée ta vitrine » | → Inscription (rôle coach) |
| Lien « J'ai déjà un compte » | → Connexion |

**Connexion** — `(auth)/connexion.tsx` [F-CPT-03]
| Élément | Action |
|---|---|
| Champs e-mail et mot de passe | — |
| Bouton « Se connecter » | ⟳ connexion, puis → l'écran d'où l'on venait (sinon les onglets du rôle) |
| Lien « Mot de passe oublié ? » | → Mot de passe oublié |
| Lien « Créer un compte » | → Inscription (rôle client) |

**Inscription** — `(auth)/inscription.tsx` [F-CPT-01]
| Élément | Action |
|---|---|
| Rappel du rôle choisi, avec le lien « Je suis plutôt coach / client » | ⟳ change le rôle |
| Champs prénom, nom, e-mail, mot de passe | — |
| Case « J'accepte les CGU et la politique de confidentialité » | → `legal/[page]` pour lire |
| Bouton « Créer mon compte » | → Vérifier l'e-mail |

**Vérifier l'e-mail** — `(auth)/verifier-email.tsx` [F-CPT-02]
| Élément | Action |
|---|---|
| Message « Un lien t'a été envoyé à … » | — |
| Bouton « Renvoyer l'e-mail » | ⟳ renvoi (une fois par minute au maximum) |
| Après le clic sur le lien de l'e-mail | → onglets client, ou → Inscription coach étape 1 |

**Mot de passe oublié** — `(auth)/mot-de-passe-oublie.tsx` [F-CPT-03]
| Élément | Action |
|---|---|
| Champ e-mail, bouton « Envoyer le lien » | ⟳ e-mail de réinitialisation |

### 4.2 Côté client (et visiteur)

**Barre d'onglets** : Explorer · Favoris · **Accueil** (au centre) · Demandes · Profil — pilule flottante en verre liquide ; l'onglet actif passe en orange

**Accueil** — `(client)/(onglets)/accueil.tsx` (maquette « Accueil client »)
| Élément | Action | Exigence |
|---|---|---|
| Avatar et « Bonjour <prénom> » (visiteur : « Bienvenue ») | → onglet Profil | — |
| Icône cloche, avec une pastille s'il y a du nouveau 🔒 | → Notifications | F-CLI-11 |
| Barre de recherche | → Explorer, champ actif | F-CLI-01 |
| Icône filtres | → Filtres | F-CLI-02 |
| Onglets Tout / Sport / Bien-être | ⟳ filtre la page | F-CLI-02 |
| Carte « Trouve ton coach idéal » | → Matching | F-CLI-05 |
| Section « À la une », carte coach, bouton « Voir le profil » | → Vitrine du coach | F-CLI-04 |
| Section « Près de toi », cartes coachs | → Vitrine du coach | F-CLI-04 |
| Cœur sur une carte 🔒 | ⟳ ajoute ou retire le favori | F-CLI-07 |
| Lien « Tout voir » | → Explorer, déjà filtré | F-CLI-01 |
| Si la localisation est refusée | Champ « Ta ville » à la place de « Près de toi » | F-CLI-01 |

**Explorer** — `(client)/(onglets)/explorer.tsx`
| Élément | Action | Exigence |
|---|---|---|
| Champ de recherche (discipline, nom ou ville) | ⟳ résultats en direct | F-CLI-01 |
| Bouton « Filtres », avec le nombre de filtres actifs | → Filtres | F-CLI-02 |
| Menu « Trier » : distance, note, prix | ⟳ | F-CLI-03 |
| Liste de résultats (20 par page, défilement infini) | → Vitrine du coach | F-CLI-04 |
| Cœur 🔒 | ⟳ favori | F-CLI-07 |
| Aucun résultat | Message, bouton « Effacer les filtres » ⟳ et lien « Essayer le matching » → Matching | — |

**Filtres** — `filtres.tsx`, fenêtre modale [F-CLI-02]
| Élément | Action |
|---|---|
| Catégorie, discipline (seulement les disciplines validées), prix maximum, lieu d'exercice, public accompagné, interrupteur « Diplôme vérifié », rayon en km | ⟳ |
| Bouton « Voir les N résultats » | → retour à Explorer, filtres appliqués |
| Lien « Réinitialiser » | ⟳ |

**Matching** — `matching/index.tsx` [F-CLI-05]
| Élément | Action |
|---|---|
| Barre de progression, croix pour quitter | → retour |
| 5 questions, une par écran : objectif, discipline, budget, lieu, disponibilités | ⟳ |
| Bouton « Continuer » (« Voir mes coachs » à la dernière question) | → question suivante, puis → Résultats |

**Résultats du matching** — `matching/resultats.tsx` [F-CLI-05]
| Élément | Action |
|---|---|
| Coachs triés par score, avec « 92 % compatible » et la raison principale | → Vitrine du coach |
| Bouton « Refaire le questionnaire » | → Matching |

**Vitrine d'un coach** — `coach/[slug].tsx` (maquette « Fiche coach ») [F-CLI-04]
| Élément | Action | Exigence |
|---|---|---|
| Bouton retour | → écran précédent | — |
| Signet 🔒 | ⟳ favori | F-CLI-07 |
| Partager | ⟳ menu de partage du téléphone (lien web) | F-WEB-01 |
| Menu « ⋯ », « Signaler ce profil » 🔒 | → Signaler | F-CLI-09 |
| Badges : disciplines, « Diplôme vérifié » pour chaque discipline, « Pro vérifié », « Nouveau » | — | F-COA-16 |
| Ligne « Zone d'intervention » | ⟳ déplie la ville et le rayon | F-COA-10 |
| Onglets Profil / Galerie / Parcours / Avis | ⟳ change le contenu | F-COA-04/06/07/12 |
| Formules et prix | — | F-COA-11 |
| Bouton fixe « Contacter <prénom> » 🔒 | → Nouvelle demande | F-CLI-06 |

> La maquette « Fiche coach » affiche « Réserver » : ce bouton devient « Contacter » en V1, la réservation arrive en V2. L'onglet « Diplômes » de la maquette devient « Parcours » (formations et expériences).

**Nouvelle demande** — `demande/nouvelle/[coachId].tsx` 🔒 [F-CLI-06]
| Élément | Action |
|---|---|
| Rappel du coach (photo, nom) | — |
| Choix de la discipline (parmi celles du coach), objectif, message, disponibilités | — |
| Bouton « Envoyer ma demande » | ⟳ envoi, puis → Demandes, avec le message « Demande envoyée » |

**Favoris** — `(client)/(onglets)/favoris.tsx` 🔒 [F-CLI-07]
| Élément | Action |
|---|---|
| Liste des coachs favoris | → Vitrine du coach |
| Cœur | ⟳ retire le favori |
| Visiteur | Message « Connecte-toi pour retrouver tes coachs favoris » et bouton → Connexion |
| Liste vide | Message et bouton « Explorer les coachs » → Explorer |

**Demandes** — `(client)/(onglets)/demandes.tsx` 🔒 [F-CLI-06, F-CLI-08]
| Élément | Action |
|---|---|
| Filtres Toutes / En attente / Acceptées (rendez-vous à fixer ou à venir) / Terminées (rendez-vous passé, refusées, annulées) | ⟳ |
| Carte « Laisse ton avis » quand un rendez-vous est passé | → Nouvel avis |
| Carte d'une demande (coach, statut, date) | → Détail de la demande |
| Visiteur | Message et bouton → Connexion |

**Détail d'une demande** — `demande/[id].tsx` 🔒
| Élément | Action | Exigence |
|---|---|---|
| Statut, message envoyé | — | F-CLI-06 |
| Si la demande est acceptée : coordonnées du coach (téléphone, e-mail), lues dans la vue `vue_coordonnees_coach` | ⟳ appeler ou écrire | H3 |
| Suivi en étapes : envoyée, acceptée, rendez-vous, avis | — | F-CLI-06 |
| Si un avis a été publié : l'avis (étoiles, commentaire) | — | F-CLI-08 |
| Date du rendez-vous fixée par le coach, ou « Rendez-vous à fixer » | — | F-CLI-08 |
| Bouton « Laisser un avis » (demande acceptée, rendez-vous passé et pas encore d'avis) | → Nouvel avis | F-CLI-08 |
| Bouton « Annuler la demande » (demande en attente) | ⟳ avec confirmation | — |

**Nouvel avis** — `avis/nouveau/[demandeId].tsx` 🔒 [F-CLI-08]
| Élément | Action |
|---|---|
| Note de 1 à 5 étoiles, commentaire | — |
| Bouton « Publier mon avis » | ⟳ puis → Détail de la demande |

**Profil (client)** — `(client)/(onglets)/profil.tsx`
| Élément | Action | Exigence |
|---|---|---|
| Photo, nom, ville | — | F-CPT-04 |
| « Paramètres du compte » 🔒 | → Paramètres | F-CPT-04/05 |
| « Devenir coach sur FitMatch » | → Inscription (rôle coach), ou, si l'on est connecté, confirmation puis → Inscription coach étape 1 | — |
| Mentions légales, Confidentialité, CGU | → `legal/[page]` | — |
| « Se déconnecter » (visiteur : « Se connecter ») | ⟳, ou → Connexion | F-CPT-03 |

**Notifications** — `notifications.tsx` 🔒 [F-CLI-11]
| Élément | Action |
|---|---|
| Liste : demande acceptée ou refusée, réponse du coach à un avis… | → l'écran concerné |

### 4.3 Côté coach

**Barre d'onglets** : Tableau de bord · Demandes · Ma vitrine · Profil

**Inscription coach** — `pro/inscription/*` (maquettes « Inscription 1 à 3 »). Une barre de progression en 4 étapes, avec un brouillon enregistré automatiquement à chaque étape.
| Étape | Contenu | Bouton principal | Exigences |
|---|---|---|---|
| 1. Domaine | Disciplines suggérées par catégorie, saisie libre avec « Ajouter », choix de la discipline principale | « Continuer » | F-COA-01/02 |
| 2. Parcours | Années d'expérience, formations (+ justificatif), expériences | « Continuer » | F-COA-03 à 06 |
| 3. Expertise | Présentation, publics, lieux, ville et rayon, tarif de base (crée une première formule) | « Continuer » | F-COA-07 à 11 |
| 4. Vérification | Téléphone (code SMS), SIRET (facultatif), liste des justificatifs exigés pour les disciplines réglementées | « Envoyer ma vitrine pour validation » | F-CPT-06, F-COA-15/17 |

Le lien « Terminer plus tard » (en haut à droite) mène au Tableau de bord, avec la vitrine en brouillon.

> La maquette « Inscription 3 » affiche « Publier ma vitrine » : ce bouton devient « Continuer », puisque l'étape 4 est ajoutée.

**Tableau de bord** — `pro/(onglets)/tableau-de-bord.tsx` (maquette « Espace coach ») [F-ESP-02]
| Élément | Action | Exigence |
|---|---|---|
| Bandeau d'état de la vitrine : Brouillon, En validation, Publiée, Suspendue | → Ma vitrine | F-COA-13 |
| Statistiques : vues sur 7 et 30 jours, demandes, note | — | F-ESP-02 |
| « Nouvelles demandes », bouton « Répondre » | → Détail de la demande reçue | F-ESP-01 |
| Carte de conseil (« Ajoute ton diplôme… ») | → l'écran concerné | F-COA-14 |
| Icône réglages | → Paramètres | F-CPT-04 |

**Demandes reçues** — `pro/(onglets)/demandes.tsx` [F-ESP-01]
| Élément | Action |
|---|---|
| Filtres Nouvelles / Acceptées / Refusées | ⟳ |
| Carte d'une demande | → Détail de la demande reçue |

**Détail d'une demande reçue** — `pro/demande/[id].tsx` [F-ESP-01]
| Élément | Action |
|---|---|
| Client (prénom, initiale du nom), discipline, objectif, message, disponibilités | — |
| Bouton « Accepter » | ⟳ le client reçoit les coordonnées du coach |
| Bouton « Refuser » | ⟳ motif facultatif |
| Bouton « Fixer le rendez-vous » (demande acceptée, rendez-vous pas encore passé) | ⟳ choix de la date ; le client pourra laisser un avis une fois cette date passée |

**Ma vitrine** — `pro/(onglets)/vitrine.tsx` [F-COA-01 à 14]
| Élément | Action |
|---|---|
| Statut de la vitrine et jauge de complétion | — |
| Sections modifiables : disciplines, présentation, parcours, expertise, zone, formules, galerie | → l'écran d'édition correspondant |
| Bouton « Voir comme un client » | → Aperçu |
| Bouton « Envoyer pour validation » (brouillon complet), « Dépublier » (vitrine publiée) | ⟳ |

**Profil (coach)** — `pro/(onglets)/profil.tsx`
| Élément | Action |
|---|---|
| Paramètres du compte, vérification du téléphone, SIRET | → Paramètres / Vérifier le téléphone |
| Mentions légales, Se déconnecter | → `legal/[page]` / ⟳ |

### 4.4 Écrans partagés

| Écran | Contenu | Exigences |
|---|---|---|
| **Paramètres** `compte/parametres.tsx` | Infos personnelles, e-mail, mot de passe, bouton « Supprimer mon compte » (double confirmation) | F-CPT-04/05 |
| **Vérifier le téléphone** `compte/verifier-telephone.tsx` | Numéro, puis code SMS à 6 chiffres | F-CPT-06 |
| **Signaler** `signaler.tsx` | Motif à choisir dans une liste, commentaire, « Envoyer » | F-CLI-09 |
| **Pages légales** `legal/[page].tsx` | Texte | RGPD |

### 4.5 Ce qui revient sur tous les écrans

- **Chargement** : des blocs gris à la place du contenu (squelettes), jamais une page blanche.
- **Erreur réseau** : un message court et un bouton « Réessayer ».
- **Liste vide** : un message qui explique ce que la liste contiendra, et un bouton qui y mène.
- **Bouton retour** en haut à gauche de chaque écran qui n'est pas un onglet. Les fenêtres modales (Filtres, Signaler) se ferment avec une croix ou en glissant vers le bas.

## 5. Contrôles de confiance pour les coachs

Tout le monde peut créer un compte coach. Une vitrine n'est **visible** qu'après ces contrôles :

| Niveau | Contrôle | Obligatoire ? | Ce que ça débloque |
|---|---|---|---|
| 1. Identité | E-mail confirmé et téléphone vérifié par SMS | **Oui** | L'envoi pour validation |
| 2. Statut pro | Numéro **SIRET** vérifié automatiquement (API publique de l'annuaire des entreprises) | Non | Le badge « Pro vérifié » |
| 3. Diplôme | Justificatif contrôlé par l'admin | **Oui** pour une discipline réglementée, sinon non | La discipline réglementée sur la vitrine, et le badge « Diplôme vérifié » |
| 4. Validation humaine | L'admin relit la vitrine avant sa **première** publication | **Oui** | La mise en ligne |

**Pourquoi pas d'attestation d'employeur ?** Demander un document à son patron freinerait les coachs salariés. Elle est donc supprimée :
- un coach **indépendant** a forcément un SIRET pour être payé directement par ses clients, il obtient donc facilement le badge « Pro vérifié » ;
- un coach **salarié sans SIRET** peut quand même publier. Il passe les niveaux 1, 3 (si sa discipline est réglementée) et 4, mais n'a pas le badge « Pro vérifié » ;
- au moment de l'envoi pour validation, une case à cocher lui fait déclarer qu'il exerce dans un cadre légal (statut déclaré ou salarié). C'est une déclaration sur l'honneur, prévue dans les CGU.

Le client voit la différence grâce aux badges, sans que le coach salarié soit bloqué.

## 6. Back-office admin (web)

Barre latérale : **Vérifications** · **Vitrines à valider** · **Disciplines** · **Signalements** · **Comptes**

| Section | Contenu | Actions | Exigences |
|---|---|---|---|
| Vérifications | File des justificatifs, du plus ancien au plus récent | Ouvrir le fichier, « Valider », « Refuser » + motif | F-ADM-01 |
| Vitrines à valider | Vitrines « en validation », avec un aperçu identique à celui du client | « Publier », « Renvoyer en brouillon » + motif | F-ADM-07 |
| Disciplines | Disciplines en attente, avec le coach qui les a créées | Valider, renommer, fusionner avec une autre, refuser, cocher « diplôme obligatoire » | F-ADM-02/03 |
| Signalements | Signalements ouverts | Masquer l'avis, suspendre la vitrine, rejeter le signalement | F-ADM-04 |
| Comptes | Recherche par nom ou e-mail | Suspendre, réactiver | F-ADM-05 |

## 7. Points à valider

1. **Un client qui devient coach** : son compte passe en mode coach (il garde son historique, mais l'interface devient celle du coach). L'alternative, plus complexe, serait un bouton pour basculer entre les deux modes. Je propose de garder la bascule pour la V2.
2. **La cloche de notifications** est prévue en V1, avec une simple liste et sans notifications push. Les notifications push arrivent en V2.
3. **Maquettes** : tous les écrans principaux sont dessinés (16 artboards). Il reste à dessiner, si besoin, les écrans simples : Nouvelle demande, Nouvel avis, Favoris, Notifications, Paramètres et Profil.
