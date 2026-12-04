-- =====================================================================
-- FitMatch — Migration 1 : structure de la base (types, tables, index)
-- Traduction du MLD de docs/mcd.md §4.
-- Les règles plus complexes (triggers) sont dans la migration 2,
-- la sécurité (RLS) dans la migration 3.
-- =====================================================================

-- Extension pour retirer les accents (sert à fabriquer les slugs : "Léa" -> "lea").
create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------
-- Types énumérés : une colonne de ce type n'accepte QUE les valeurs listées.
-- ---------------------------------------------------------------------
create type public.role_utilisateur as enum ('client', 'coach', 'admin');
create type public.statut_compte as enum ('actif', 'suspendu');
create type public.statut_vitrine as enum ('brouillon', 'en_validation', 'publiee', 'suspendue');
create type public.statut_discipline as enum ('en_attente', 'validee', 'refusee');
create type public.statut_verification as enum ('non_fourni', 'en_attente', 'verifiee', 'refusee');
create type public.type_media as enum ('photo', 'video');
create type public.statut_demande as enum ('envoyee', 'acceptee', 'refusee', 'annulee');
create type public.statut_moderation as enum ('visible', 'masque');
create type public.statut_signalement as enum ('ouvert', 'traite', 'rejete');

-- ---------------------------------------------------------------------
-- Utilisateurs (RG01, RG02)
-- ---------------------------------------------------------------------

-- Un utilisateur = un compte. Son id est le même que dans auth.users (géré par Supabase) :
-- le mot de passe n'est donc jamais stocké dans nos tables.
create table public.utilisateur (
  id_utilisateur uuid primary key references auth.users (id) on delete cascade,
  email text not null unique check (char_length(email) <= 255),
  role public.role_utilisateur not null,
  prenom text not null check (char_length(prenom) between 1 and 60),
  nom text not null check (char_length(nom) between 1 and 60),
  photo_url text,
  telephone text check (telephone ~ '^\+[1-9][0-9]{6,14}$'), -- format international : +33612345678
  telephone_verifie boolean not null default false,
  date_inscription timestamptz not null default now(),
  statut_compte public.statut_compte not null default 'actif'
);

-- Spécialisation "coach" : une ligne par coach, qui complète sa ligne utilisateur.
create table public.coach (
  id_utilisateur uuid primary key references public.utilisateur (id_utilisateur) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'), -- RG25 : adresse lisible, ex. lea-martin
  presentation text check (char_length(presentation) <= 300),
  annees_experience integer check (annees_experience between 0 and 50),
  ville text,
  code_postal text check (code_postal ~ '^[0-9]{5}$'),
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  rayon_km integer check (rayon_km between 0 and 100),
  statut_vitrine public.statut_vitrine not null default 'brouillon',
  date_publication timestamptz,
  siret text check (siret ~ '^[0-9]{14}$'), -- RG23 : facultatif
  siret_verifie boolean not null default false,
  date_declaration timestamptz, -- déclaration sur l'honneur (RG22)
  date_validation timestamptz, -- première validation par un admin (RG24)
  motif_renvoi text check (char_length(motif_renvoi) <= 500),
  id_admin_validateur uuid references public.utilisateur (id_utilisateur) on delete set null
);

-- Spécialisation "client".
create table public.client (
  id_utilisateur uuid primary key references public.utilisateur (id_utilisateur) on delete cascade,
  ville text,
  code_postal text check (code_postal ~ '^[0-9]{5}$'),
  latitude numeric(9, 6),
  longitude numeric(9, 6)
);

-- ---------------------------------------------------------------------
-- Disciplines (RG03 à RG06)
-- ---------------------------------------------------------------------
create table public.categorie (
  id_categorie integer generated always as identity primary key, -- numéro automatique
  libelle_categorie text not null unique check (char_length(libelle_categorie) <= 50)
);

create table public.discipline (
  id_discipline integer generated always as identity primary key,
  libelle_discipline text not null check (char_length(libelle_discipline) between 2 and 80),
  statut_discipline public.statut_discipline not null default 'en_attente',
  diplome_obligatoire boolean not null default false,
  id_categorie integer not null references public.categorie (id_categorie),
  -- RG04 : le coach qui a proposé la discipline (vide pour celles créées par nous).
  id_coach_createur uuid references public.coach (id_utilisateur) on delete set null
);
-- Libellé unique sans tenir compte des majuscules : "Yoga" et "yoga" sont la même discipline.
create unique index discipline_libelle_unique on public.discipline (lower(libelle_discipline));

-- Association PRATIQUER : quelles disciplines exerce chaque coach.
create table public.coach_discipline (
  id_coach uuid references public.coach (id_utilisateur) on delete cascade,
  id_discipline integer references public.discipline (id_discipline) on delete cascade,
  est_principale boolean not null default false,
  primary key (id_coach, id_discipline)
);
-- RG06 : index unique "partiel" = au plus UNE ligne principale par coach.
create unique index coach_une_discipline_principale on public.coach_discipline (id_coach) where est_principale;

-- ---------------------------------------------------------------------
-- Parcours (RG07 à RG10)
-- ---------------------------------------------------------------------
create table public.formation (
  id_formation integer generated always as identity primary key,
  intitule text not null check (char_length(intitule) <= 150),
  organisme text check (char_length(organisme) <= 150),
  -- Pas plus tard que l'année en cours : vérifié par un trigger (migration 2),
  -- car une contrainte CHECK ne peut pas utiliser la date du jour.
  annee_obtention integer check (annee_obtention >= 1950),
  justificatif_chemin text, -- chemin du fichier dans le stockage privé "justificatifs"
  statut_verification public.statut_verification not null default 'non_fourni',
  motif_refus text check (char_length(motif_refus) <= 500),
  date_verification timestamptz,
  id_coach uuid not null references public.coach (id_utilisateur) on delete cascade,
  id_discipline integer references public.discipline (id_discipline) on delete set null,
  id_admin_verificateur uuid references public.utilisateur (id_utilisateur) on delete set null
);

create table public.experience (
  id_experience integer generated always as identity primary key,
  poste text not null check (char_length(poste) <= 120),
  structure text check (char_length(structure) <= 120),
  date_debut date not null,
  date_fin date, -- vide = poste actuel
  id_coach uuid not null references public.coach (id_utilisateur) on delete cascade,
  check (date_fin is null or date_fin > date_debut) -- RG10
);

-- ---------------------------------------------------------------------
-- Expertise et offre (RG11 à RG13)
-- ---------------------------------------------------------------------
create table public.public_cible (
  id_public integer generated always as identity primary key,
  libelle_public text not null unique check (char_length(libelle_public) <= 60)
);

create table public.coach_public (
  id_coach uuid references public.coach (id_utilisateur) on delete cascade,
  id_public integer references public.public_cible (id_public) on delete cascade,
  primary key (id_coach, id_public)
);

create table public.lieu_exercice (
  id_lieu integer generated always as identity primary key,
  libelle_lieu text not null unique check (char_length(libelle_lieu) <= 40)
);

create table public.coach_lieu (
  id_coach uuid references public.coach (id_utilisateur) on delete cascade,
  id_lieu integer references public.lieu_exercice (id_lieu) on delete cascade,
  primary key (id_coach, id_lieu)
);

create table public.formule (
  id_formule integer generated always as identity primary key,
  libelle_formule text not null check (char_length(libelle_formule) <= 80),
  duree_minutes integer check (duree_minutes > 0),
  nb_seances integer not null default 1 check (nb_seances >= 1),
  prix numeric(7, 2) not null check (prix > 0),
  id_coach uuid not null references public.coach (id_utilisateur) on delete cascade
);

create table public.media (
  id_media integer generated always as identity primary key,
  url_media text not null,
  type_media public.type_media not null,
  ordre integer not null default 0,
  id_coach uuid not null references public.coach (id_utilisateur) on delete cascade
);

-- ---------------------------------------------------------------------
-- Mise en relation (RG14, RG15)
-- ---------------------------------------------------------------------
create table public.demande_contact (
  id_demande integer generated always as identity primary key,
  objectif text check (char_length(objectif) <= 200),
  message text not null check (char_length(message) between 1 and 1000),
  disponibilites text check (char_length(disponibilites) <= 300),
  date_envoi timestamptz not null default now(),
  statut_demande public.statut_demande not null default 'envoyee',
  date_reponse timestamptz,
  -- RG15 : date du premier rendez-vous, fixée par le coach une fois la demande acceptée.
  -- L'avis n'est possible qu'une fois cette date passée.
  date_rendez_vous timestamptz,
  id_client uuid not null references public.client (id_utilisateur) on delete cascade,
  id_coach uuid not null references public.coach (id_utilisateur) on delete cascade,
  id_discipline integer references public.discipline (id_discipline) on delete set null
);

create table public.avis (
  id_avis integer generated always as identity primary key,
  note integer not null check (note between 1 and 5),
  commentaire text check (char_length(commentaire) <= 1000),
  date_avis timestamptz not null default now(),
  statut_moderation public.statut_moderation not null default 'visible',
  reponse_coach text check (char_length(reponse_coach) <= 500),
  date_reponse_coach timestamptz,
  -- RG15 : UNIQUE = une demande reçoit au maximum un avis.
  id_demande integer not null unique references public.demande_contact (id_demande) on delete cascade
);

-- ---------------------------------------------------------------------
-- Divers (RG19 à RG21)
-- ---------------------------------------------------------------------
create table public.favori (
  id_client uuid references public.client (id_utilisateur) on delete cascade,
  id_coach uuid references public.coach (id_utilisateur) on delete cascade,
  date_ajout timestamptz not null default now(),
  primary key (id_client, id_coach) -- RG19 : un même coach une seule fois
);

create table public.consultation (
  id_consultation bigint generated always as identity primary key,
  date_consultation timestamptz not null default now(),
  id_coach uuid not null references public.coach (id_utilisateur) on delete cascade,
  id_utilisateur uuid references public.utilisateur (id_utilisateur) on delete set null -- vide = visiteur
);

create table public.signalement (
  id_signalement integer generated always as identity primary key,
  motif text not null check (char_length(motif) between 1 and 500),
  date_signalement timestamptz not null default now(),
  statut_signalement public.statut_signalement not null default 'ouvert',
  id_auteur uuid not null references public.utilisateur (id_utilisateur) on delete cascade,
  id_coach_vise uuid references public.coach (id_utilisateur) on delete cascade,
  id_avis_vise integer references public.avis (id_avis) on delete cascade,
  -- RG21 : exactement une cible (une vitrine OU un avis).
  check (num_nonnulls(id_coach_vise, id_avis_vise) = 1)
);

-- ---------------------------------------------------------------------
-- Index : accélèrent les recherches fréquentes (comme l'index d'un livre).
-- ---------------------------------------------------------------------
create index coach_statut_ville on public.coach (statut_vitrine, ville);
create index coach_discipline_par_discipline on public.coach_discipline (id_discipline);
create index formation_par_coach on public.formation (id_coach);
create index experience_par_coach on public.experience (id_coach);
create index formule_par_coach on public.formule (id_coach);
create index media_par_coach on public.media (id_coach, ordre);
create index demande_par_client on public.demande_contact (id_client, date_envoi desc);
create index demande_par_coach on public.demande_contact (id_coach, date_envoi desc);
create index consultation_par_coach on public.consultation (id_coach, date_consultation);
create index favori_par_coach on public.favori (id_coach);
