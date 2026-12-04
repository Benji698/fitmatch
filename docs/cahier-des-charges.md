# FitMatch — Cahier des charges

> Version 0.2 — 4 décembre 2026
> Statut : brouillon à valider
> Documents liés : [MCD et règles de gestion](mcd.md) · [Navigation et écrans](navigation.md) · [Maquettes](https://claude.ai/artifact/AdzMMpYKLPiR7T7ZtCSJHS)

---

## 1. Contexte

Beaucoup de professionnels du sport et du bien-être travaillent seuls : coachs sportifs, professeurs de yoga, praticiens en massage bien-être, sophrologues, nutritionnistes… Pour trouver des clients, ils comptent surtout sur le bouche-à-oreille, Instagram ou un site perso qu'ils doivent entretenir eux-mêmes.

Côté client, rien ne permet aujourd'hui de chercher simplement « un prof de yoga diplômé près de chez moi, à moins de 40 € la séance », puis de comparer les profils.

## 2. Objectifs

| # | Objectif | Comment on le mesure |
|---|---|---|
| O1 | Donner à chaque praticien une **vitrine pro gratuite** qu'il remplit en moins de 10 minutes | Temps de l'inscription en 4 étapes |
| O2 | Permettre à un client de **trouver un praticien adapté** à son besoin, à sa ville et à son budget | Nombre de demandes de contact envoyées |
| O3 | Créer de la **confiance** grâce aux diplômes vérifiés et aux avis de vrais clients | Part des vitrines avec au moins une formation vérifiée |
| O4 | **Lancer l'app pour de vrai**, d'abord dans une seule ville | Nombre de vitrines publiées au lancement |

## 3. Acteurs

| Acteur | Description | Ce qu'il fait principalement |
|---|---|---|
| **Visiteur** | Personne qui n'a pas de compte | Parcourt les vitrines et fait des recherches |
| **Client** | Particulier inscrit qui cherche un praticien | Envoie des demandes de contact, laisse des avis, gère ses favoris |
| **Coach** (praticien) | Pro du sport ou du bien-être, indépendant ou salarié, diplômé ou non | Crée et gère sa vitrine, répond aux demandes |
| **Administrateur** | Membre de l'équipe FitMatch | Vérifie les diplômes, modère les disciplines et les avis, suspend des comptes |

> Dans toute l'app, « coach » désigne n'importe quel praticien, quelle que soit sa discipline.

## 4. Périmètre

### Dans la V1 (MVP)
- Inscription et connexion par e-mail (client ou coach)
- Navigation sans compte : on cherche et on consulte les vitrines librement, le compte n'est demandé qu'au moment d'agir
- Inscription coach en 4 étapes : **domaine**, **parcours**, **expertise**, **vérification**
- Contrôles de confiance avant la publication d'une vitrine (téléphone, SIRET facultatif, diplôme pour les disciplines réglementées, validation par l'admin)
- Page web publique pour chaque vitrine, à partager
- Vitrine publique du coach
- Recherche et filtres
- Questionnaire de matching
- Demande de contact
- Avis
- Favoris
- Espace coach avec ses statistiques
- Back-office administrateur

### Hors V1 (prévu pour la V2 et après)
- Réservation de créneaux dans un agenda
- Paiement en ligne (Stripe Connect) : l'écran « Réservation » des maquettes en fait partie
- Messagerie instantanée
- Abonnement « mise en avant » pour les coachs
- Notifications push avancées
- Carte interactive

## 5. Exigences fonctionnelles

**Priorité** : **M** = obligatoire en V1, **S** = souhaitable en V1, **C** = si on a le temps.

### 5.1 Comptes (tous les acteurs)
| ID | Exigence | Prio |
|---|---|---|
| F-CPT-01 | Créer un compte avec e-mail et mot de passe, en choisissant son rôle (client ou coach) | M |
| F-CPT-02 | Confirmer son adresse e-mail avant de pouvoir publier quoi que ce soit | M |
| F-CPT-03 | Se connecter, se déconnecter, réinitialiser son mot de passe | M |
| F-CPT-04 | Modifier ses informations personnelles et sa photo | M |
| F-CPT-05 | Supprimer son compte et toutes ses données (RGPD) | M |
| F-CPT-06 | Vérifier son numéro de téléphone par un code SMS (obligatoire pour un coach) | M |

### 5.2 Coach : inscription et vitrine
| ID | Exigence | Prio |
|---|---|---|
| F-COA-01 | **Domaine** : choisir une ou plusieurs disciplines dans la liste, ou en **saisir une nouvelle librement**. Une discipline saisie reste « en attente » jusqu'à ce que l'admin la valide, mais elle s'affiche quand même sur la vitrine du coach | M |
| F-COA-02 | Indiquer sa discipline principale (celle qui s'affiche en premier) | S |
| F-COA-03 | **Parcours** : renseigner ses années d'expérience | M |
| F-COA-04 | **Parcours** : ajouter, modifier et supprimer ses formations et diplômes (intitulé, organisme, année, discipline concernée) | M |
| F-COA-05 | **Parcours** : déposer un justificatif (PDF ou photo) pour chaque formation, afin d'obtenir le badge « vérifié » | M |
| F-COA-06 | **Parcours** : ajouter ses expériences professionnelles (poste, structure, date de début, date de fin si l'expérience est terminée) | M |
| F-COA-07 | **Expertise** : rédiger une présentation de 300 caractères maximum | M |
| F-COA-08 | **Expertise** : choisir les publics qu'il accompagne (débutants, seniors, femmes enceintes…) | S |
| F-COA-09 | **Expertise** : choisir où il exerce (domicile, cabinet, salle, extérieur, visio) | M |
| F-COA-10 | Définir sa ville et son rayon d'intervention en km | M |
| F-COA-11 | Créer ses formules et tarifs (séance unique, packs…) | M |
| F-COA-12 | Ajouter des photos et vidéos à sa galerie (12 au maximum en V1) | S |
| F-COA-13 | Envoyer sa vitrine pour validation. Après la validation de l'admin elle est publiée, et le coach peut ensuite la dépublier ou la republier sans nouvelle validation | M |
| F-COA-14 | Voir son taux de complétion du profil, avec des conseils pour l'améliorer | S |
| F-COA-15 | Renseigner son numéro SIRET, vérifié automatiquement auprès de l'annuaire des entreprises, pour obtenir le badge « Pro vérifié » (facultatif) | S |
| F-COA-16 | Afficher sur la vitrine les badges « Pro vérifié », « Diplôme vérifié » (par discipline) et « Nouveau » | M |
| F-COA-17 | Déclarer sur l'honneur, à l'envoi pour validation, exercer dans un cadre légal (statut déclaré ou salarié) | M |

### 5.3 Coach : espace pro
| ID | Exigence | Prio |
|---|---|---|
| F-ESP-01 | Voir la liste des demandes de contact reçues, et les accepter ou les refuser | M |
| F-ESP-02 | Voir ses statistiques : vues de la vitrine sur 7 et 30 jours, nombre de demandes, note moyenne | S |
| F-ESP-03 | Répondre publiquement à un avis (une seule réponse par avis) | C |

### 5.4 Client et visiteur
| ID | Exigence | Prio |
|---|---|---|
| F-CLI-01 | Rechercher par discipline, nom de coach ou ville | M |
| F-CLI-02 | Filtrer par catégorie (Sport, Bien-être, Accompagnement), prix maximum, lieu d'exercice, « formation vérifiée », public accompagné | M |
| F-CLI-03 | Trier par distance, note ou prix | S |
| F-CLI-04 | Consulter la vitrine d'un coach (accessible sans compte) | M |
| F-CLI-05 | **Matching** : répondre à 5 questions (objectif, discipline, budget, lieu, disponibilités) et recevoir une liste de coachs classés selon leur correspondance | S |
| F-CLI-06 | Envoyer une demande de contact (message, objectif, disponibilités) — compte obligatoire | M |
| F-CLI-07 | Ajouter un coach à ses favoris et l'en retirer | S |
| F-CLI-08 | Laisser **un seul avis par demande de contact, une fois le rendez-vous avec le coach passé** (note de 1 à 5 et commentaire) | M |
| F-CLI-09 | Signaler une vitrine ou un avis | S |
| F-CLI-10 | Utiliser l'accueil, la recherche et les vitrines sans compte. Le compte n'est demandé que pour agir, et on revient ensuite à l'écran d'origine | M |
| F-CLI-11 | Voir la liste de ses notifications (demande acceptée ou refusée, réponse à un avis). Pas de notification push en V1 | S |

### 5.5 Administrateur (back-office web)
| ID | Exigence | Prio |
|---|---|---|
| F-ADM-01 | Voir la file des justificatifs à vérifier, puis valider ou refuser chaque formation en indiquant un motif | M |
| F-ADM-02 | Valider, renommer, fusionner ou refuser une discipline proposée par un coach | M |
| F-ADM-03 | Indiquer pour chaque discipline si un diplôme est obligatoire (activité réglementée) | M |
| F-ADM-04 | Modérer les avis et les signalements (masquer ou rétablir) | M |
| F-ADM-05 | Suspendre ou réactiver un compte | M |
| F-ADM-06 | Gérer les listes de référence : catégories, publics, lieux d'exercice | S |
| F-ADM-07 | Valider la **première** publication de chaque vitrine, ou la renvoyer en brouillon avec un motif | M |

### 5.6 Site web
| ID | Exigence | Prio |
|---|---|---|
| F-WEB-01 | Chaque vitrine publiée a une adresse web publique (`fitmatch.fr/coach/<slug>`) que le coach peut partager. Elle ouvre l'app si elle est installée, sinon la page web | S |

## 6. Règles métier principales

Elles sont détaillées et numérotées dans le [MCD](mcd.md#2-règles-de-gestion). Les plus importantes :

1. **Discipline libre, mais modérée.** Un coach peut créer une discipline. Elle reste « en attente » jusqu'à la décision de l'admin, et seules les disciplines validées apparaissent dans les filtres de recherche.
2. **Le badge « vérifié » est attribué formation par formation**, pas au coach dans son ensemble. Une vitrine affiche « Diplôme vérifié » dès qu'au moins une formation est vérifiée pour la discipline affichée.
3. **Activités réglementées.** Si une discipline est marquée « diplôme obligatoire » (par exemple l'encadrement sportif contre rémunération, qui exige une carte professionnelle), la vitrine ne peut être publiée pour cette discipline qu'avec une formation vérifiée correspondante.
4. **Le bien-être n'est pas du soin.** Les praticiens bien-être (massage, drainage lymphatique bien-être…) ne peuvent pas employer de vocabulaire médical (« soigner », « traiter », « thérapeutique »). L'app le rappelle au moment de la saisie de la présentation.
5. **Avis authentiques.** Un avis n'est possible qu'après un **rendez-vous** : la demande de contact doit être acceptée par le coach, qui fixe ensuite la date du rendez-vous, et l'avis s'ouvre une fois cette date passée. Un simple contact ne suffit pas. Une demande ne peut recevoir qu'un seul avis.
6. **Une vitrine publiée doit être complète** : au moins une discipline, une présentation, une ville, un lieu d'exercice et une formule.
7. **N'importe qui ne s'improvise pas coach.** Créer un compte coach est libre, mais une vitrine n'est visible qu'après : un téléphone vérifié, la déclaration sur l'honneur, un diplôme vérifié pour chaque discipline réglementée, et la validation de l'admin pour la première publication. Le SIRET est facultatif et donne le badge « Pro vérifié ». Il n'y a **pas d'attestation d'employeur**, pour ne pas freiner les coachs salariés. Le détail est dans [navigation.md §5](navigation.md#5-contrôles-de-confiance-pour-les-coachs).

## 7. Exigences non fonctionnelles

| Domaine | Exigence |
|---|---|
| **Sécurité** | Authentification gérée par Supabase Auth (mots de passe hachés, jetons JWT). Les droits d'accès sont appliqués dans la base par les règles **RLS** (Row Level Security) : chacun ne modifie que ses propres données, et seul l'admin change un statut de vérification. Justificatifs stockés dans un espace **privé**, lisible uniquement par leur propriétaire et l'admin. Tout le trafic passe en HTTPS. |
| **RGPD** | Consentement à l'inscription. Mentions légales et politique de confidentialité. Données limitées au nécessaire : l'adresse exacte du coach n'est jamais affichée, seulement sa ville et son rayon. Droit d'accès et de suppression. Justificatifs supprimés 12 mois après leur vérification. |
| **Performance** | Une liste de résultats s'affiche en moins de 2 secondes en 4G. Les images sont compressées avant l'envoi. Les résultats sont paginés par 20. |
| **Accessibilité** | Contraste du texte d'au moins 4,5:1. Zones tactiles d'au moins 44 px. Libellés pour les lecteurs d'écran. Prise en charge de la taille de texte du système. |
| **Ergonomie** | Respect des maquettes : thème sombre et chaud, accent orange, police Urbanist, boutons en pilule. Inscription coach découpée en 4 étapes, avec brouillon enregistré automatiquement. |
| **Compatibilité** | iOS 16 et plus, Android 10 et plus. Le back-office tourne dans un navigateur récent. |
| **Maintenabilité** | TypeScript strict. Schéma de base versionné par migrations SQL. Code sur Git avec des commits explicites. README d'installation. |

## 8. Contraintes techniques et architecture

```
┌──────────────────────┐        ┌───────────────────────────────┐
│ App mobile           │        │ Supabase                      │
│ React Native + Expo  │◀──────▶│ • PostgreSQL + règles RLS     │
│ (TypeScript)         │ HTTPS  │ • Auth (e-mail)               │
└──────────────────────┘        │ • Storage (photos, justifs)   │
┌──────────────────────┐        │ • Edge Functions (matching)   │
│ Back-office admin    │◀──────▶│                               │
│ (web, Expo Web)      │        └───────────────────────────────┘
└──────────────────────┘
```

| Choix | Pourquoi |
|---|---|
| React Native + Expo | Une seule base de code pour iOS et Android, test immédiat sur téléphone avec Expo Go |
| Supabase | PostgreSQL (SQL standard, robuste), authentification et stockage fournis, règles de sécurité écrites directement dans la base |
| Recherche par distance | Latitude et longitude de la ville stockées sur le coach, distance calculée en SQL (formule de Haversine). Pas besoin de PostGIS en V1 |
| Matching | Score calculé côté serveur (fonction SQL ou Edge Function) : discipline, budget, lieu, public et distance, chacun pondéré |

## 9. Cas d'utilisation principaux

1. **Le coach crée sa vitrine** : il s'inscrit et confirme son e-mail, renseigne son domaine, son parcours et son expertise, vérifie son téléphone (et son SIRET s'il en a un), puis envoie sa vitrine pour validation. L'admin vérifie les justificatifs et publie la vitrine.
2. **Le client trouve un coach** : il fait une recherche (ou passe par le matching), filtre les résultats, ouvre une vitrine, puis envoie une demande de contact.
3. **Le coach traite la demande** : il reçoit une notification et accepte la demande. L'échange se poursuit hors de l'app en V1 (téléphone ou e-mail communiqués à l'acceptation).
4. **Le coach fixe la date du rendez-vous**, puis, une fois le rendez-vous passé, **le client laisse un avis**. La note moyenne du coach est recalculée.
5. **L'admin vérifie un diplôme** : il ouvre le justificatif et le valide. Le badge « vérifié » apparaît sur la vitrine.

## 10. Planning et livrables

| Phase | Contenu | Livrable |
|---|---|---|
| 1. Cadrage | Cahier des charges, MCD, maquettes | Ce document, `mcd.md`, canevas de maquettes |
| 2. Fondations | Projet Expo, kit de composants du style, Supabase (tables, RLS, auth) | Dépôt Git, migrations SQL |
| 3. Parcours coach | Inscription en 4 étapes, vitrine, espace pro | Application testable sur Expo Go |
| 4. Parcours client | Recherche, filtres, fiche, demande de contact, avis, favoris | Application testable |
| 5. Admin et confiance | Back-office, vérification, validation des vitrines, modération, RGPD | Back-office web |
| 6. Tests et bêta | Jeu d'essai, tests avec de vrais coachs, corrections | Fiche de tests, retours bêta |

## 11. Risques

| Risque | Impact | Parade |
|---|---|---|
| Faux diplômes | Perte de confiance | Vérification manuelle par l'admin, badge attribué formation par formation |
| Faux coachs ou comptes créés à la chaîne | Perte de confiance | Téléphone vérifié, validation de la première publication par l'admin, signalements |
| Contrôles trop lourds pour les coachs | Peu d'inscriptions | SIRET facultatif, pas d'attestation d'employeur, brouillon enregistré à chaque étape |
| Pas assez de coachs au lancement | App vide pour les clients | Lancer dans une seule ville, inscription coach très rapide, recruter des coachs proches |
| Faux avis | Perte de confiance | Avis liés à une demande acceptée, signalements |
| Activité réglementée exercée sans diplôme | Risque légal | Disciplines « diplôme obligatoire », règle de publication (§6.3) |
| Périmètre trop large pour un premier lancement | Lancement retardé | Priorités M/S/C : on livre d'abord tous les M |

## 12. Hypothèses à valider

- [ ] **H1** : la recherche se fait par ville et rayon en km, sans carte interactive en V1
- [ ] **H2** : la vitrine est gratuite pour les coachs en V1, le modèle économique sera décidé pour la V2
- [ ] **H3** : en V1, l'échange se poursuit hors de l'app une fois la demande acceptée
