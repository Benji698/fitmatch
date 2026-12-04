-- =====================================================================
-- FitMatch — Migration 2 : règles de gestion programmées dans la base
-- (fonctions et triggers). Un trigger = du code lancé automatiquement
-- par la base à chaque ajout ou modification d'une ligne.
--
-- Principe de confiance utilisé partout :
--   auth.uid() est l'id de la personne connectée dans l'app.
--   S'il est vide, l'appel vient du serveur (fonction Edge, éditeur SQL) : on lui fait confiance.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Outils
-- ---------------------------------------------------------------------

-- Vrai si la personne connectée est admin.
-- "security definer" = la fonction s'exécute avec les droits de son créateur,
-- ce qui lui permet de lire la table utilisateur sans être bloquée par la RLS.
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.utilisateur
    where id_utilisateur = auth.uid() and role = 'admin'
  );
$$;

-- Vrai si l'appel vient de l'app d'un utilisateur qui n'est PAS admin.
create or replace function public.appel_non_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select auth.uid() is not null and not public.est_admin();
$$;

-- Fabrique un slug unique à partir du prénom et du nom (RG25).
-- "Léa Martin" -> "lea-martin", puis "lea-martin-2" si déjà pris.
create or replace function public.generer_slug(p_prenom text, p_nom text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  base text;
  candidat text;
  numero integer := 1;
begin
  -- minuscules, sans accents, tout ce qui n'est pas lettre/chiffre devient un tiret
  -- (on précise le dictionnaire 'extensions.unaccent' car search_path est vide)
  base := lower(extensions.unaccent('extensions.unaccent'::regdictionary, p_prenom || ' ' || p_nom));
  base := trim(both '-' from regexp_replace(base, '[^a-z0-9]+', '-', 'g'));
  base := left(coalesce(nullif(base, ''), 'coach'), 70);
  candidat := base;
  while exists (select 1 from public.coach where slug = candidat) loop
    numero := numero + 1;
    candidat := base || '-' || numero;
  end loop;
  return candidat;
end;
$$;

-- ---------------------------------------------------------------------
-- Création automatique du profil à l'inscription
-- ---------------------------------------------------------------------
-- Quand Supabase crée un compte (auth.users), on crée la ligne "utilisateur"
-- et la ligne "coach" ou "client", avec les infos envoyées par l'app
-- (prénom, nom, rôle : voir inscription.tsx).
create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public.role_utilisateur;
  v_prenom text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'prenom'), ''), 'Prénom');
  v_nom text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'nom'), ''), 'Nom');
begin
  -- Sécurité : on ne peut JAMAIS devenir admin en s'inscrivant. Tout ce qui n'est pas "coach" devient client.
  v_role := case when new.raw_user_meta_data ->> 'role' = 'coach' then 'coach' else 'client' end;

  insert into public.utilisateur (id_utilisateur, email, role, prenom, nom)
  values (new.id, new.email, v_role, v_prenom, v_nom);

  if v_role = 'coach' then
    insert into public.coach (id_utilisateur, slug) values (new.id, public.generer_slug(v_prenom, v_nom));
  else
    insert into public.client (id_utilisateur) values (new.id);
  end if;

  return new;
end;
$$;

create trigger a_la_creation_du_compte
  after insert on auth.users
  for each row execute function public.creer_profil();

-- ---------------------------------------------------------------------
-- Colonnes protégées : l'app ne peut pas modifier certaines valeurs elle-même
-- ---------------------------------------------------------------------

-- Utilisateur : rôle, e-mail, téléphone vérifié et statut du compte.
-- telephone_verifie ne passe à vrai que par la fonction serveur de vérification SMS.
create or replace function public.proteger_utilisateur()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.appel_non_admin() then
    if new.role is distinct from old.role
      or new.email is distinct from old.email
      or new.telephone_verifie is distinct from old.telephone_verifie
      or new.statut_compte is distinct from old.statut_compte then
      raise exception 'Modification non autorisée.';
    end if;
  end if;
  -- Changer de numéro oblige à le vérifier de nouveau.
  if new.telephone is distinct from old.telephone and new.telephone_verifie = old.telephone_verifie then
    new.telephone_verifie := false;
  end if;
  return new;
end;
$$;

create trigger proteger_utilisateur
  before update on public.utilisateur
  for each row execute function public.proteger_utilisateur();

-- Coach : SIRET vérifié, slug, et champs remplis par l'admin.
create or replace function public.proteger_coach()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.appel_non_admin() then
    if new.siret_verifie is distinct from old.siret_verifie
      or new.slug is distinct from old.slug
      or new.date_validation is distinct from old.date_validation
      or new.id_admin_validateur is distinct from old.id_admin_validateur
      or new.motif_renvoi is distinct from old.motif_renvoi then
      raise exception 'Modification non autorisée.';
    end if;
  end if;
  -- Changer de SIRET retire le badge "Pro vérifié" jusqu'à la prochaine vérification (RG23).
  if new.siret is distinct from old.siret and new.siret_verifie = old.siret_verifie then
    new.siret_verifie := false;
  end if;
  return new;
end;
$$;

-- Nom en "a_" : PostgreSQL lance les triggers par ordre alphabétique,
-- celui-ci doit passer AVANT le contrôle du statut (qui modifie lui-même certaines colonnes).
create trigger a_proteger_coach
  before update on public.coach
  for each row execute function public.proteger_coach();

-- Formation : seul un admin vérifie ou refuse (RG09).
create or replace function public.proteger_formation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.annee_obtention > extract(year from now()) then
    raise exception 'L''année d''obtention ne peut pas être dans le futur.';
  end if;

  if public.appel_non_admin() then
    -- Le coach ne choisit pas le statut : il est calculé selon la présence d'un justificatif.
    if tg_op = 'INSERT'
      or new.justificatif_chemin is distinct from old.justificatif_chemin
      or new.intitule is distinct from old.intitule
      or new.id_discipline is distinct from old.id_discipline then
      new.statut_verification := case when new.justificatif_chemin is null then 'non_fourni' else 'en_attente' end;
      new.motif_refus := null;
      new.date_verification := null;
      new.id_admin_verificateur := null;
    elsif new.statut_verification is distinct from old.statut_verification
      or new.motif_refus is distinct from old.motif_refus
      or new.date_verification is distinct from old.date_verification
      or new.id_admin_verificateur is distinct from old.id_admin_verificateur then
      raise exception 'Seul un admin peut vérifier une formation.';
    end if;
  elsif tg_op = 'UPDATE' and new.statut_verification is distinct from old.statut_verification
    and new.statut_verification in ('verifiee', 'refusee') then
    -- Un admin vient de trancher : on garde la date et son identité (RG09).
    new.date_verification := now();
    new.id_admin_verificateur := auth.uid();
  end if;
  return new;
end;
$$;

create trigger proteger_formation
  before insert or update on public.formation
  for each row execute function public.proteger_formation();

-- Discipline proposée par un coach : toujours "en attente", créateur = lui (RG04).
create or replace function public.proteger_discipline()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.appel_non_admin() then
    new.statut_discipline := 'en_attente';
    new.diplome_obligatoire := false;
    new.id_coach_createur := auth.uid();
  end if;
  return new;
end;
$$;

create trigger proteger_discipline
  before insert on public.discipline
  for each row execute function public.proteger_discipline();

-- ---------------------------------------------------------------------
-- RG13 : 12 médias maximum par coach
-- ---------------------------------------------------------------------
create or replace function public.limiter_medias()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.media where id_coach = new.id_coach) >= 12 then
    raise exception 'La galerie est limitée à 12 médias.';
  end if;
  return new;
end;
$$;

create trigger limiter_medias
  before insert on public.media
  for each row execute function public.limiter_medias();

-- ---------------------------------------------------------------------
-- Cycle de vie de la vitrine (RG16, RG17, RG22, RG24)
-- ---------------------------------------------------------------------

-- Vérifie qu'une vitrine peut être publiée. Lève une erreur claire sinon.
create or replace function public.verifier_vitrine_publiable(p_coach uuid)
returns void
language plpgsql
security definer -- doit lire auth.users et toutes les tables liées
set search_path = ''
as $$
declare
  c public.coach;
  discipline_sans_diplome text;
begin
  select * into c from public.coach where id_utilisateur = p_coach;

  -- RG16 : contenu minimum
  if not exists (select 1 from public.coach_discipline where id_coach = p_coach) then
    raise exception 'Ajoute au moins une discipline.';
  end if;
  if coalesce(trim(c.presentation), '') = '' then
    raise exception 'Ajoute une présentation.';
  end if;
  if coalesce(trim(c.ville), '') = '' then
    raise exception 'Indique ta ville.';
  end if;
  if not exists (select 1 from public.coach_lieu where id_coach = p_coach) then
    raise exception 'Choisis au moins un lieu d''exercice.';
  end if;
  if not exists (select 1 from public.formule where id_coach = p_coach) then
    raise exception 'Ajoute au moins une formule.';
  end if;

  -- RG17 : disciplines réglementées = formation vérifiée obligatoire
  select d.libelle_discipline into discipline_sans_diplome
  from public.coach_discipline cd
  join public.discipline d on d.id_discipline = cd.id_discipline
  where cd.id_coach = p_coach
    and d.diplome_obligatoire
    and not exists (
      select 1 from public.formation f
      where f.id_coach = p_coach and f.id_discipline = d.id_discipline and f.statut_verification = 'verifiee'
    )
  limit 1;
  if discipline_sans_diplome is not null then
    raise exception 'La discipline « % » demande un diplôme vérifié.', discipline_sans_diplome;
  end if;
end;
$$;

-- Contrôle chaque changement de statut_vitrine.
create or replace function public.controler_statut_vitrine()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  admin boolean := auth.uid() is null or public.est_admin();
begin
  if new.statut_vitrine = old.statut_vitrine then
    return new;
  end if;

  -- Une vitrine suspendue ne peut être débloquée que par un admin.
  if old.statut_vitrine = 'suspendue' and not admin then
    raise exception 'Ta vitrine est suspendue. Contacte le support.';
  end if;
  -- Seul un admin suspend.
  if new.statut_vitrine = 'suspendue' and not admin then
    raise exception 'Action réservée aux admins.';
  end if;
  -- Le coach ne publie jamais directement : il demande "en_validation",
  -- et la base publie toute seule si la vitrine a déjà été validée une fois (voir plus bas).
  if new.statut_vitrine = 'publiee' and not admin then
    raise exception 'Envoie ta vitrine en validation.';
  end if;

  -- Envoi en validation par le coach
  if new.statut_vitrine = 'en_validation' then
    -- RG22 : e-mail vérifié, téléphone vérifié, déclaration sur l'honneur
    if not exists (select 1 from auth.users where id = new.id_utilisateur and email_confirmed_at is not null) then
      raise exception 'Confirme ton e-mail avant d''envoyer ta vitrine.';
    end if;
    if not (select telephone_verifie from public.utilisateur where id_utilisateur = new.id_utilisateur) then
      raise exception 'Vérifie ton numéro de téléphone avant d''envoyer ta vitrine.';
    end if;
    if new.date_declaration is null then
      raise exception 'La déclaration sur l''honneur est obligatoire.';
    end if;
    perform public.verifier_vitrine_publiable(new.id_utilisateur);
    new.motif_renvoi := null;

    -- RG24 : déjà validée une fois (et pas suspendue) -> republication directe, sans nouvelle validation.
    if old.date_validation is not null and old.statut_vitrine <> 'suspendue' then
      new.statut_vitrine := 'publiee';
    end if;
  end if;

  -- Publication
  if new.statut_vitrine = 'publiee' then
    if old.date_validation is null then
      -- Première publication : un admin valide une vitrine en attente (RG24), et on garde son identité.
      if old.statut_vitrine <> 'en_validation' then
        raise exception 'La vitrine doit d''abord passer en validation.';
      end if;
      new.date_validation := now();
      new.id_admin_validateur := auth.uid();
    end if;
    perform public.verifier_vitrine_publiable(new.id_utilisateur);
    new.date_publication := coalesce(old.date_publication, now());
  end if;

  return new;
end;
$$;

create trigger b_controler_statut_vitrine
  before update of statut_vitrine on public.coach
  for each row execute function public.controler_statut_vitrine();

-- ---------------------------------------------------------------------
-- Demandes de contact : qui peut faire quoi sur le statut
-- ---------------------------------------------------------------------
create or replace function public.controler_demande()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    -- Une demande commence toujours "envoyée", et seulement vers une vitrine publiée.
    new.statut_demande := 'envoyee';
    new.date_reponse := null;
    new.date_rendez_vous := null; -- le rendez-vous est fixé plus tard, par le coach
    if not exists (select 1 from public.coach where id_utilisateur = new.id_coach and statut_vitrine = 'publiee') then
      raise exception 'Ce coach n''est pas disponible.';
    end if;
    return new;
  end if;

  if public.appel_non_admin() then
    -- Le contenu de la demande ne change plus après l'envoi.
    if new.message is distinct from old.message or new.id_client is distinct from old.id_client
      or new.id_coach is distinct from old.id_coach then
      raise exception 'Une demande envoyée ne peut pas être modifiée.';
    end if;
    if new.statut_demande is distinct from old.statut_demande then
      if old.statut_demande <> 'envoyee' then
        raise exception 'Cette demande a déjà reçu une réponse.';
      end if;
      -- Le coach accepte ou refuse ; le client peut annuler.
      if auth.uid() = old.id_coach and new.statut_demande in ('acceptee', 'refusee') then
        new.date_reponse := now();
      elsif auth.uid() = old.id_client and new.statut_demande = 'annulee' then
        null; -- rien à ajouter
      else
        raise exception 'Changement de statut non autorisé.';
      end if;
    end if;
    -- Rendez-vous (RG15) : seul le coach le fixe, et seulement sur une demande acceptée.
    if new.date_rendez_vous is distinct from old.date_rendez_vous then
      if auth.uid() <> old.id_coach then
        raise exception 'Seul le coach peut fixer le rendez-vous.';
      end if;
      if new.statut_demande <> 'acceptee' then
        raise exception 'Accepte d''abord la demande avant de fixer un rendez-vous.';
      end if;
      -- Un rendez-vous déjà passé ne bouge plus : sinon le coach pourrait bloquer un avis après coup.
      if old.date_rendez_vous is not null and old.date_rendez_vous <= now() then
        raise exception 'Ce rendez-vous a déjà eu lieu.';
      end if;
      if new.date_rendez_vous is null then
        raise exception 'Indique une date de rendez-vous.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger controler_demande
  before insert or update on public.demande_contact
  for each row execute function public.controler_demande();

-- ---------------------------------------------------------------------
-- Avis : le client écrit l'avis, le coach écrit seulement sa réponse
-- (RG15 "demande acceptée et rendez-vous passé" est vérifiée par la règle RLS d'insertion, migration 3)
-- ---------------------------------------------------------------------
create or replace function public.controler_avis()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_coach uuid;
begin
  if public.appel_non_admin() then
    select id_coach into v_coach from public.demande_contact where id_demande = coalesce(new.id_demande, old.id_demande);

    if tg_op = 'INSERT' then
      new.statut_moderation := 'visible';
      new.reponse_coach := null;
      new.date_reponse_coach := null;
    elsif auth.uid() = v_coach then
      -- Le coach ne touche qu'à sa réponse.
      if new.note is distinct from old.note or new.commentaire is distinct from old.commentaire
        or new.statut_moderation is distinct from old.statut_moderation or new.id_demande is distinct from old.id_demande then
        raise exception 'Tu peux seulement répondre à cet avis.';
      end if;
      new.date_reponse_coach := now();
    else
      -- Le client modifie sa note et son commentaire, pas la réponse ni la modération.
      if new.reponse_coach is distinct from old.reponse_coach
        or new.statut_moderation is distinct from old.statut_moderation or new.id_demande is distinct from old.id_demande then
        raise exception 'Modification non autorisée.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create trigger controler_avis
  before insert or update on public.avis
  for each row execute function public.controler_avis();

-- ---------------------------------------------------------------------
-- Statistiques des coachs (note moyenne, nombre d'avis)
-- Calculées à la volée plutôt que stockées : jamais d'incohérence.
-- ---------------------------------------------------------------------
create view public.vue_coach_stats as
select
  d.id_coach,
  round(avg(a.note), 1) as note_moyenne,
  count(a.id_avis)::integer as nombre_avis
from public.avis a
join public.demande_contact d on d.id_demande = a.id_demande
where a.statut_moderation = 'visible'
group by d.id_coach;

-- Profil public d'un coach publié : uniquement les colonnes sans risque
-- (pas d'e-mail ni de téléphone). La vue s'exécute avec les droits de son créateur,
-- c'est voulu : elle filtre elle-même les lignes et les colonnes montrées.
create view public.vue_profil_public as
select u.id_utilisateur, u.prenom, u.nom, u.photo_url
from public.utilisateur u
join public.coach c on c.id_utilisateur = u.id_utilisateur
where c.statut_vitrine = 'publiee' and u.statut_compte = 'actif';

-- ---------------------------------------------------------------------
-- Coordonnées du coach, visibles par le client UNIQUEMENT quand sa demande est acceptée.
-- Comme vue_profil_public, la vue s'exécute avec les droits de son créateur
-- (la table utilisateur est privée) et filtre elle-même ce qu'elle montre :
-- - seulement les demandes du client connecté (auth.uid()),
-- - seulement si le coach a accepté.
-- Une ligne par demande : l'écran "Détail d'une demande" la lit avec id_demande.
-- ---------------------------------------------------------------------
create view public.vue_coordonnees_coach as
select
  d.id_demande,
  d.id_coach,
  u.email,
  u.telephone
from public.demande_contact d
join public.utilisateur u on u.id_utilisateur = d.id_coach
where d.id_client = auth.uid()
  and d.statut_demande = 'acceptee'
  and u.statut_compte = 'actif';

-- Les visiteurs non connectés n'y ont jamais accès (auth.uid() serait vide de toute façon).
revoke all on public.vue_coordonnees_coach from anon;
