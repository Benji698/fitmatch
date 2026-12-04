# FitMatch — MCD, règles de gestion et MLD

> Version 0.2 — 4 décembre 2026
> Méthode : Merise
> Documents liés : [Cahier des charges](cahier-des-charges.md) · [Navigation et écrans](navigation.md)

---

## 1. Dictionnaire des données

| Code | Signification | Type | Contraintes |
|---|---|---|---|
| id_utilisateur | Identifiant d'un utilisateur | UUID | Identique à l'id Supabase Auth |
| email | Adresse e-mail | Texte (255) | Unique, obligatoire |
| role | Rôle de l'utilisateur | Énuméré | client, coach, admin |
| prenom, nom | Prénom et nom | Texte (60) | Obligatoires |
| photo_url | Chemin de la photo de profil | Texte | Facultatif |
| telephone | Numéro de téléphone | Texte (20) | Format international, ex. +33612345678 |
| telephone_verifie | Téléphone confirmé par code SMS | Booléen | Par défaut : faux |
| date_inscription | Date de création du compte | Horodatage | Par défaut : maintenant |
| statut_compte | État du compte | Énuméré | actif, suspendu |
| presentation | Texte de présentation du coach | Texte (300) | Obligatoire pour publier |
| annees_experience | Nombre d'années d'expérience | Entier | 0 à 50 |
| ville, code_postal | Localisation (commune) | Texte | L'adresse exacte n'est jamais stockée |
| latitude, longitude | Coordonnées de la commune | Décimal (9,6) | Servent au calcul de distance |
| rayon_km | Rayon d'intervention du coach | Entier | 0 à 100 |
| statut_vitrine | État de la vitrine | Énuméré | brouillon, en_validation, publiee, suspendue |
| slug | Identifiant lisible de la vitrine dans l'adresse web | Texte (80) | Unique, ex. lucas-martin |
| siret | Numéro SIRET du coach | Texte (14) | Facultatif, 14 chiffres |
| siret_verifie | SIRET confirmé par l'annuaire des entreprises | Booléen | Par défaut : faux |
| date_declaration | Date de la déclaration sur l'honneur (cadre légal) | Horodatage | Obligatoire pour l'envoi en validation |
| date_validation | Date de la validation de la première publication | Horodatage | Facultatif |
| motif_renvoi | Raison d'un renvoi en brouillon par l'admin | Texte (500) | Facultatif |
| date_publication | Date de la première publication | Horodatage | Facultatif |
| id_categorie, libelle_categorie | Catégorie de disciplines | Entier, Texte (50) | Ex. : Sport et forme |
| id_discipline, libelle_discipline | Discipline pratiquée | Entier, Texte (80) | Libellé unique, sans tenir compte des majuscules |
| statut_discipline | État de modération | Énuméré | en_attente, validee, refusee |
| diplome_obligatoire | Activité réglementée | Booléen | Par défaut : faux |
| est_principale | Discipline mise en avant par le coach | Booléen | Une seule par coach |
| id_formation, intitule, organisme, annee_obtention | Formation ou diplôme | Entier, Texte, Texte, Entier | annee_obtention entre 1950 et l'année en cours |
| justificatif_chemin | Fichier dans l'espace de stockage privé | Texte | Facultatif |
| statut_verification | Vérification de la formation | Énuméré | non_fourni, en_attente, verifiee, refusee |
| motif_refus, date_verification | Résultat de la vérification | Texte, Horodatage | Facultatifs |
| id_experience, poste, structure, date_debut, date_fin | Expérience professionnelle | Entier, Texte, Texte, Date, Date | date_fin vide = poste actuel |
| id_public, libelle_public | Public accompagné | Entier, Texte (60) | Ex. : Seniors |
| id_lieu, libelle_lieu | Lieu d'exercice | Entier, Texte (40) | Domicile, cabinet, salle, extérieur, visio |
| id_formule, libelle_formule, duree_minutes, nb_seances, prix | Formule tarifaire | Entier, Texte, Entier, Entier, Décimal (7,2) | prix > 0, nb_seances ≥ 1 |
| id_media, url_media, type_media, ordre | Élément de la galerie | Entier, Texte, Énuméré, Entier | type : photo ou video |
| id_demande, objectif, message, disponibilites | Demande de contact | Entier, Texte | message obligatoire |
| date_envoi, statut_demande, date_reponse | Suivi de la demande | Horodatage, Énuméré, Horodatage | statut : envoyee, acceptee, refusee, annulee |
| date_rendez_vous | Premier rendez-vous fixé par le coach | Horodatage | Facultatif, seulement si la demande est acceptée |
| id_avis, note, commentaire, date_avis | Avis client | Entier, Entier, Texte (1000), Horodatage | note de 1 à 5 |
| statut_moderation | Visibilité de l'avis | Énuméré | visible, masque |
| reponse_coach, date_reponse_coach | Réponse publique du coach | Texte (500), Horodatage | Facultatifs |
| date_ajout | Date de mise en favori | Horodatage | — |
| id_consultation, date_consultation | Vue d'une vitrine | Entier, Horodatage | Sert aux statistiques |
| id_signalement, motif, date_signalement, statut_signalement | Signalement | Entier, Texte, Horodatage, Énuméré | statut : ouvert, traite, rejete |

## 2. Règles de gestion

**Utilisateurs**
- **RG01** : un utilisateur possède un seul compte, identifié par son e-mail, et n'a qu'un seul rôle : client, coach ou admin.
- **RG02** : un coach et un client sont des utilisateurs particuliers (spécialisation). Un admin n'a pas de données propres en plus de celles de l'utilisateur.

**Disciplines**
- **RG03** : une discipline appartient à une et une seule catégorie. Une catégorie regroupe zéro ou plusieurs disciplines.
- **RG04** : un coach peut créer une discipline qui n'existe pas encore. Elle est alors « en attente », et on garde en mémoire le coach qui l'a créée.
- **RG05** : seules les disciplines « validées » apparaissent dans les filtres de recherche. Une discipline en attente reste visible sur la vitrine du coach qui l'a créée.
- **RG06** : un coach pratique zéro ou plusieurs disciplines (au moins une pour publier, cf. RG16). Une seule peut être sa discipline principale.

**Parcours**
- **RG07** : un coach possède zéro ou plusieurs formations. Une formation appartient à un seul coach.
- **RG08** : une formation peut concerner une discipline précise.
- **RG09** : une formation avec un justificatif passe « en attente ». Seul un admin peut la mettre à « vérifiée » ou « refusée », et l'app garde en mémoire quel admin l'a vérifiée.
- **RG10** : un coach peut renseigner zéro ou plusieurs expériences. Une expérience appartient à un seul coach, et sa date de fin, si elle existe, est postérieure à sa date de début.

**Expertise et offre**
- **RG11** : un coach accompagne zéro ou plusieurs publics et exerce dans zéro ou plusieurs lieux.
- **RG12** : un coach propose zéro ou plusieurs formules. Une formule appartient à un seul coach.
- **RG13** : un coach a au maximum 12 médias dans sa galerie.

**Mise en relation**
- **RG14** : un client envoie zéro ou plusieurs demandes de contact. Une demande est envoyée par un seul client, à un seul coach, et peut porter sur une discipline.
- **RG15** : un avis porte sur une seule demande, qui doit avoir le statut « acceptée » et dont la date de rendez-vous est passée (un simple contact ne suffit pas). Une demande reçoit au maximum un avis, et seul le client qui l'a envoyée peut le rédiger.

**Publication et confiance**
- **RG16** : pour être publiée, une vitrine doit avoir au moins une discipline, une présentation, une ville, un lieu d'exercice et une formule.
- **RG17** : si une discipline est marquée « diplôme obligatoire », le coach ne peut l'afficher sur sa vitrine publiée que s'il possède une formation vérifiée qui concerne cette discipline.
- **RG18** : le badge « vérifié » d'une discipline s'affiche dès qu'au moins une formation vérifiée la concerne.

**Divers**
- **RG19** : un client peut mettre zéro ou plusieurs coachs en favori, et un même coach au maximum une fois.
- **RG20** : chaque ouverture d'une vitrine publiée enregistre une consultation, par un utilisateur connecté ou un visiteur anonyme.
- **RG21** : un signalement est fait par un utilisateur et vise soit une vitrine (coach), soit un avis, jamais les deux à la fois.

**Contrôles de confiance**
- **RG22** : un coach ne peut envoyer sa vitrine en validation que si son e-mail et son téléphone sont vérifiés et qu'il a fait la déclaration sur l'honneur.
- **RG23** : le SIRET est facultatif. S'il est renseigné et confirmé par l'annuaire des entreprises, le badge « Pro vérifié » s'affiche.
- **RG24** : la première publication d'une vitrine est validée par un admin, dont on garde l'identité. Ensuite, le coach peut dépublier et republier sans nouvelle validation, sauf si sa vitrine a été suspendue.
- **RG25** : chaque coach a un slug unique, utilisé dans l'adresse web de sa vitrine.

## 3. MCD

### 3.1 Entités

Les identifiants sont soulignés.

- **UTILISATEUR** (<u>id_utilisateur</u>, email, role, prenom, nom, photo_url, telephone, telephone_verifie, date_inscription, statut_compte)
  - **COACH** : spécialisation de UTILISATEUR (slug, presentation, annees_experience, ville, code_postal, latitude, longitude, rayon_km, statut_vitrine, date_publication, siret, siret_verifie, date_declaration, date_validation, motif_renvoi)
  - **CLIENT** : spécialisation de UTILISATEUR (ville, code_postal, latitude, longitude)
- **CATEGORIE** (<u>id_categorie</u>, libelle_categorie)
- **DISCIPLINE** (<u>id_discipline</u>, libelle_discipline, statut_discipline, diplome_obligatoire)
- **FORMATION** (<u>id_formation</u>, intitule, organisme, annee_obtention, justificatif_chemin, statut_verification, motif_refus, date_verification)
- **EXPERIENCE** (<u>id_experience</u>, poste, structure, date_debut, date_fin)
- **PUBLIC_CIBLE** (<u>id_public</u>, libelle_public)
- **LIEU_EXERCICE** (<u>id_lieu</u>, libelle_lieu)
- **FORMULE** (<u>id_formule</u>, libelle_formule, duree_minutes, nb_seances, prix)
- **MEDIA** (<u>id_media</u>, url_media, type_media, ordre)
- **DEMANDE_CONTACT** (<u>id_demande</u>, objectif, message, disponibilites, date_envoi, statut_demande, date_reponse, date_rendez_vous)
- **AVIS** (<u>id_avis</u>, note, commentaire, date_avis, statut_moderation, reponse_coach, date_reponse_coach)
- **CONSULTATION** (<u>id_consultation</u>, date_consultation)
- **SIGNALEMENT** (<u>id_signalement</u>, motif, date_signalement, statut_signalement)

### 3.2 Associations et cardinalités

| Association | Entité A (card.) | Entité B (card.) | Attributs | RG |
|---|---|---|---|---|
| APPARTENIR | DISCIPLINE (1,1) | CATEGORIE (0,n) | — | RG03 |
| CREER | DISCIPLINE (0,1) | COACH (0,n) | — | RG04 |
| PRATIQUER | COACH (0,n) | DISCIPLINE (0,n) | est_principale | RG06 |
| POSSEDER | FORMATION (1,1) | COACH (0,n) | — | RG07 |
| CONCERNER | FORMATION (0,1) | DISCIPLINE (0,n) | — | RG08 |
| VERIFIER | FORMATION (0,1) | UTILISATEUR [admin] (0,n) | — | RG09 |
| VALIDER_VITRINE | COACH (0,1) | UTILISATEUR [admin] (0,n) | — | RG24 |
| AVOIR_EXERCE | EXPERIENCE (1,1) | COACH (0,n) | — | RG10 |
| ACCOMPAGNER | COACH (0,n) | PUBLIC_CIBLE (0,n) | — | RG11 |
| EXERCER | COACH (0,n) | LIEU_EXERCICE (0,n) | — | RG11 |
| PROPOSER | FORMULE (1,1) | COACH (0,n) | — | RG12 |
| ILLUSTRER | MEDIA (1,1) | COACH (0,n) | — | RG13 |
| ENVOYER | DEMANDE_CONTACT (1,1) | CLIENT (0,n) | — | RG14 |
| RECEVOIR | DEMANDE_CONTACT (1,1) | COACH (0,n) | — | RG14 |
| PORTER_SUR | DEMANDE_CONTACT (0,1) | DISCIPLINE (0,n) | — | RG14 |
| EVALUER | AVIS (1,1) | DEMANDE_CONTACT (0,1) | — | RG15 |
| METTRE_EN_FAVORI | CLIENT (0,n) | COACH (0,n) | date_ajout | RG19 |
| CONCERNER_VUE | CONSULTATION (1,1) | COACH (0,n) | — | RG20 |
| CONSULTER | CONSULTATION (0,1) | UTILISATEUR (0,n) | — | RG20 |
| SIGNALER | SIGNALEMENT (1,1) | UTILISATEUR (0,n) | — | RG21 |
| VISER_COACH | SIGNALEMENT (0,1) | COACH (0,n) | — | RG21 |
| VISER_AVIS | SIGNALEMENT (0,1) | AVIS (0,n) | — | RG21 |

**Contraintes qui ne se voient pas dans les cardinalités** : RG06 (une seule discipline principale), RG15 (la demande doit être acceptée et le rendez-vous passé), RG16, RG17 et RG22 (conditions d'envoi et de publication), RG21 (une seule cible par signalement), RG24 (seul un admin fait passer une vitrine de « en_validation » à « publiee »). Elles seront programmées dans la base, sous forme de contraintes CHECK, d'index uniques partiels et de triggers.

### 3.3 Schéma

Ce schéma utilise la notation « pattes de corbeau » : `||` = exactement 1, `o|` = 0 ou 1, `o{` = 0 ou plusieurs. Les associations plusieurs-à-plusieurs y apparaissent déjà comme des tables de liaison.

```mermaid
erDiagram
    UTILISATEUR ||--o| COACH : "est un"
    UTILISATEUR ||--o| CLIENT : "est un"

    CATEGORIE ||--o{ DISCIPLINE : regroupe
    COACH |o--o{ DISCIPLINE : "cree"
    COACH ||--o{ COACH_DISCIPLINE : pratique
    DISCIPLINE ||--o{ COACH_DISCIPLINE : "est pratiquee"

    COACH ||--o{ FORMATION : possede
    DISCIPLINE |o--o{ FORMATION : concerne
    UTILISATEUR |o--o{ FORMATION : "verifie (admin)"
    UTILISATEUR |o--o{ COACH : "valide la vitrine (admin)"
    COACH ||--o{ EXPERIENCE : "a exerce"

    COACH ||--o{ COACH_PUBLIC : accompagne
    PUBLIC_CIBLE ||--o{ COACH_PUBLIC : "concerne"
    COACH ||--o{ COACH_LIEU : exerce
    LIEU_EXERCICE ||--o{ COACH_LIEU : "accueille"

    COACH ||--o{ FORMULE : propose
    COACH ||--o{ MEDIA : illustre

    CLIENT ||--o{ DEMANDE_CONTACT : envoie
    COACH ||--o{ DEMANDE_CONTACT : recoit
    DISCIPLINE |o--o{ DEMANDE_CONTACT : "porte sur"
    DEMANDE_CONTACT ||--o| AVIS : "est evaluee par"

    CLIENT ||--o{ FAVORI : ajoute
    COACH ||--o{ FAVORI : "est favori"

    COACH ||--o{ CONSULTATION : "est consulte"
    UTILISATEUR |o--o{ CONSULTATION : consulte

    UTILISATEUR ||--o{ SIGNALEMENT : signale
    COACH |o--o{ SIGNALEMENT : vise
    AVIS |o--o{ SIGNALEMENT : vise
```

## 4. MLD (modèle relationnel)

Les clés primaires sont soulignées, les clés étrangères précédées de #.

- **utilisateur** (<u>id_utilisateur</u>, email, role, prenom, nom, photo_url, telephone, telephone_verifie, date_inscription, statut_compte)
- **coach** (<u>#id_utilisateur</u>, slug, presentation, annees_experience, ville, code_postal, latitude, longitude, rayon_km, statut_vitrine, date_publication, siret, siret_verifie, date_declaration, date_validation, motif_renvoi, #id_admin_validateur)
- **client** (<u>#id_utilisateur</u>, ville, code_postal, latitude, longitude)
- **categorie** (<u>id_categorie</u>, libelle_categorie)
- **discipline** (<u>id_discipline</u>, libelle_discipline, statut_discipline, diplome_obligatoire, #id_categorie, #id_coach_createur)
- **coach_discipline** (<u>#id_coach, #id_discipline</u>, est_principale)
- **formation** (<u>id_formation</u>, intitule, organisme, annee_obtention, justificatif_chemin, statut_verification, motif_refus, date_verification, #id_coach, #id_discipline, #id_admin_verificateur)
- **experience** (<u>id_experience</u>, poste, structure, date_debut, date_fin, #id_coach)
- **public_cible** (<u>id_public</u>, libelle_public)
- **coach_public** (<u>#id_coach, #id_public</u>)
- **lieu_exercice** (<u>id_lieu</u>, libelle_lieu)
- **coach_lieu** (<u>#id_coach, #id_lieu</u>)
- **formule** (<u>id_formule</u>, libelle_formule, duree_minutes, nb_seances, prix, #id_coach)
- **media** (<u>id_media</u>, url_media, type_media, ordre, #id_coach)
- **demande_contact** (<u>id_demande</u>, objectif, message, disponibilites, date_envoi, statut_demande, date_reponse, date_rendez_vous, #id_client, #id_coach, #id_discipline)
- **avis** (<u>id_avis</u>, note, commentaire, date_avis, statut_moderation, reponse_coach, date_reponse_coach, #id_demande) — `id_demande` est UNIQUE (RG15)
- **favori** (<u>#id_client, #id_coach</u>, date_ajout)
- **consultation** (<u>id_consultation</u>, date_consultation, #id_coach, #id_utilisateur)
- **signalement** (<u>id_signalement</u>, motif, date_signalement, statut_signalement, #id_auteur, #id_coach_vise, #id_avis_vise)

### Notes pour l'implémentation dans Supabase

- `utilisateur.id_utilisateur` reprend l'id de `auth.users` : le mot de passe n'est jamais stocké dans nos tables.
- Les énumérés deviennent des types `ENUM` PostgreSQL, et les tables de référence (catégorie, public, lieu) sont pré-remplies par une migration.
- **Pour RG06**, on crée un index unique partiel sur `coach_discipline (id_coach) WHERE est_principale`.
- **Pour RG21**, on ajoute une contrainte `CHECK (num_nonnulls(id_coach_vise, id_avis_vise) = 1)`.
- **Pour RG15, RG16, RG17, RG22 et RG24**, on écrit des triggers qui contrôlent chaque changement de `statut_vitrine`.
- **Pour RG25**, `slug` est UNIQUE ; il est généré à partir du prénom et du nom, avec un numéro en cas de doublon.
- `telephone_verifie` et `siret_verifie` ne sont jamais modifiés directement par l'app : seules des fonctions côté serveur (vérification du code SMS, appel à l'annuaire des entreprises) peuvent les passer à vrai. Les règles RLS limitent en plus l'écriture de `statut_verification` et `statut_discipline` au rôle admin.
- **La note moyenne et le nombre d'avis ne sont pas stockés.** Ils sont calculés par une vue SQL `vue_coach_stats`, ce qui évite les incohérences.
