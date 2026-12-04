-- =====================================================================
-- FitMatch — Migration 3 : sécurité (Row Level Security)
--
-- La RLS filtre les LIGNES que chaque personne peut lire ou modifier.
-- Une fois activée sur une table, tout est interdit sauf ce qu'une "policy" autorise.
-- C'est elle qui protège les données, car la clé publique de l'app est visible par tous.
--
-- Rôles Supabase : "anon" = visiteur non connecté, "authenticated" = connecté.
-- "(select auth.uid())" est écrit entre parenthèses pour que la base ne le calcule
-- qu'une fois par requête (plus rapide sur les grandes tables).
-- =====================================================================

-- Petite fonction : la vitrine de ce coach est-elle publiée ?
-- security definer pour lire coach sans repasser par ses propres règles RLS.
create or replace function public.vitrine_publiee(p_coach uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.coach where id_utilisateur = p_coach and statut_vitrine = 'publiee');
$$;

-- Activation de la RLS sur toutes les tables.
alter table public.utilisateur enable row level security;
alter table public.coach enable row level security;
alter table public.client enable row level security;
alter table public.categorie enable row level security;
alter table public.discipline enable row level security;
alter table public.coach_discipline enable row level security;
alter table public.formation enable row level security;
alter table public.experience enable row level security;
alter table public.public_cible enable row level security;
alter table public.coach_public enable row level security;
alter table public.lieu_exercice enable row level security;
alter table public.coach_lieu enable row level security;
alter table public.formule enable row level security;
alter table public.media enable row level security;
alter table public.demande_contact enable row level security;
alter table public.avis enable row level security;
alter table public.favori enable row level security;
alter table public.consultation enable row level security;
alter table public.signalement enable row level security;

-- ---------------------------------------------------------------------
-- Utilisateur : chacun voit et modifie sa propre ligne ; l'admin voit tout.
-- Les infos publiques des coachs passent par la vue vue_profil_public (migration 2).
-- Pas de policy INSERT : la ligne est créée par le trigger d'inscription.
-- ---------------------------------------------------------------------
create policy "utilisateur : lire soi-même ou admin" on public.utilisateur
  for select to authenticated
  using (id_utilisateur = (select auth.uid()) or (select public.est_admin()));

create policy "utilisateur : modifier soi-même ou admin" on public.utilisateur
  for update to authenticated
  using (id_utilisateur = (select auth.uid()) or (select public.est_admin()));

-- ---------------------------------------------------------------------
-- Coach : tout le monde voit les vitrines publiées, le coach voit la sienne.
-- ---------------------------------------------------------------------
create policy "coach : lire les vitrines publiées" on public.coach
  for select to anon, authenticated
  using (statut_vitrine = 'publiee' or id_utilisateur = (select auth.uid()) or (select public.est_admin()));

create policy "coach : modifier sa vitrine ou admin" on public.coach
  for update to authenticated
  using (id_utilisateur = (select auth.uid()) or (select public.est_admin()));

-- ---------------------------------------------------------------------
-- Client : privé (lui et l'admin uniquement).
-- ---------------------------------------------------------------------
create policy "client : lire soi-même ou admin" on public.client
  for select to authenticated
  using (id_utilisateur = (select auth.uid()) or (select public.est_admin()));

create policy "client : modifier soi-même" on public.client
  for update to authenticated
  using (id_utilisateur = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Tables de référence (catégories, publics, lieux) : lecture pour tous, écriture admin.
-- ---------------------------------------------------------------------
create policy "categorie : lecture publique" on public.categorie for select to anon, authenticated using (true);
create policy "categorie : admin" on public.categorie for all to authenticated
  using ((select public.est_admin())) with check ((select public.est_admin()));

create policy "public_cible : lecture publique" on public.public_cible for select to anon, authenticated using (true);
create policy "public_cible : admin" on public.public_cible for all to authenticated
  using ((select public.est_admin())) with check ((select public.est_admin()));

create policy "lieu_exercice : lecture publique" on public.lieu_exercice for select to anon, authenticated using (true);
create policy "lieu_exercice : admin" on public.lieu_exercice for all to authenticated
  using ((select public.est_admin())) with check ((select public.est_admin()));

-- ---------------------------------------------------------------------
-- Discipline (RG04, RG05)
-- Visible si validée, ou proposée par moi, ou affichée sur une vitrine publiée.
-- ---------------------------------------------------------------------
create policy "discipline : lecture" on public.discipline
  for select to anon, authenticated
  using (
    statut_discipline = 'validee'
    or id_coach_createur = (select auth.uid())
    or (select public.est_admin())
    or exists (
      select 1 from public.coach_discipline cd
      where cd.id_discipline = discipline.id_discipline and public.vitrine_publiee(cd.id_coach)
    )
  );

-- Un coach peut proposer une discipline (le trigger la met "en attente").
create policy "discipline : proposer (coach)" on public.discipline
  for insert to authenticated
  with check (exists (select 1 from public.coach where id_utilisateur = (select auth.uid())) or (select public.est_admin()));

create policy "discipline : modérer (admin)" on public.discipline
  for update to authenticated
  using ((select public.est_admin()));

create policy "discipline : supprimer (admin)" on public.discipline
  for delete to authenticated
  using ((select public.est_admin()));

-- ---------------------------------------------------------------------
-- Contenu de la vitrine : même logique pour 7 tables.
-- Lecture : vitrine publiée, ou c'est la mienne, ou admin.
-- Écriture : seulement le coach propriétaire.
-- ---------------------------------------------------------------------
create policy "coach_discipline : lecture" on public.coach_discipline for select to anon, authenticated
  using (public.vitrine_publiee(id_coach) or id_coach = (select auth.uid()) or (select public.est_admin()));
create policy "coach_discipline : écriture" on public.coach_discipline for all to authenticated
  using (id_coach = (select auth.uid())) with check (id_coach = (select auth.uid()));

create policy "formation : lecture" on public.formation for select to anon, authenticated
  using (public.vitrine_publiee(id_coach) or id_coach = (select auth.uid()) or (select public.est_admin()));
create policy "formation : écriture" on public.formation for all to authenticated
  using (id_coach = (select auth.uid())) with check (id_coach = (select auth.uid()));
-- L'admin modifie les formations pour les vérifier (RG09).
create policy "formation : vérification (admin)" on public.formation for update to authenticated
  using ((select public.est_admin()));

create policy "experience : lecture" on public.experience for select to anon, authenticated
  using (public.vitrine_publiee(id_coach) or id_coach = (select auth.uid()) or (select public.est_admin()));
create policy "experience : écriture" on public.experience for all to authenticated
  using (id_coach = (select auth.uid())) with check (id_coach = (select auth.uid()));

create policy "coach_public : lecture" on public.coach_public for select to anon, authenticated
  using (public.vitrine_publiee(id_coach) or id_coach = (select auth.uid()) or (select public.est_admin()));
create policy "coach_public : écriture" on public.coach_public for all to authenticated
  using (id_coach = (select auth.uid())) with check (id_coach = (select auth.uid()));

create policy "coach_lieu : lecture" on public.coach_lieu for select to anon, authenticated
  using (public.vitrine_publiee(id_coach) or id_coach = (select auth.uid()) or (select public.est_admin()));
create policy "coach_lieu : écriture" on public.coach_lieu for all to authenticated
  using (id_coach = (select auth.uid())) with check (id_coach = (select auth.uid()));

create policy "formule : lecture" on public.formule for select to anon, authenticated
  using (public.vitrine_publiee(id_coach) or id_coach = (select auth.uid()) or (select public.est_admin()));
create policy "formule : écriture" on public.formule for all to authenticated
  using (id_coach = (select auth.uid())) with check (id_coach = (select auth.uid()));

create policy "media : lecture" on public.media for select to anon, authenticated
  using (public.vitrine_publiee(id_coach) or id_coach = (select auth.uid()) or (select public.est_admin()));
create policy "media : écriture" on public.media for all to authenticated
  using (id_coach = (select auth.uid())) with check (id_coach = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Demandes de contact (RG14) : visibles par le client qui l'envoie et le coach qui la reçoit.
-- Les changements de statut autorisés sont contrôlés par le trigger controler_demande.
-- ---------------------------------------------------------------------
create policy "demande : lire les miennes" on public.demande_contact
  for select to authenticated
  using (id_client = (select auth.uid()) or id_coach = (select auth.uid()) or (select public.est_admin()));

create policy "demande : envoyer (client)" on public.demande_contact
  for insert to authenticated
  with check (id_client = (select auth.uid()));

create policy "demande : répondre ou annuler" on public.demande_contact
  for update to authenticated
  using (id_client = (select auth.uid()) or id_coach = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Avis (RG15)
-- ---------------------------------------------------------------------
create policy "avis : lecture" on public.avis
  for select to anon, authenticated
  using (
    -- avis visibles d'une vitrine publiée
    (statut_moderation = 'visible' and exists (
      select 1 from public.demande_contact d
      where d.id_demande = avis.id_demande and public.vitrine_publiee(d.id_coach)
    ))
    -- ou un avis qui me concerne (j'en suis l'auteur ou le coach)
    or exists (
      select 1 from public.demande_contact d
      where d.id_demande = avis.id_demande
        and (d.id_client = (select auth.uid()) or d.id_coach = (select auth.uid()))
    )
    or (select public.est_admin())
  );

-- RG15 : seulement sur MA demande, acceptée, et une fois le rendez-vous passé
-- (un simple contact ne suffit pas pour noter un coach).
create policy "avis : rédiger (client, rendez-vous passé)" on public.avis
  for insert to authenticated
  with check (exists (
    select 1 from public.demande_contact d
    where d.id_demande = avis.id_demande
      and d.id_client = (select auth.uid())
      and d.statut_demande = 'acceptee'
      and d.date_rendez_vous <= now()
  ));

-- Le client modifie son avis, le coach y répond, l'admin modère (colonnes contrôlées par trigger).
create policy "avis : modifier" on public.avis
  for update to authenticated
  using (
    (select public.est_admin())
    or exists (
      select 1 from public.demande_contact d
      where d.id_demande = avis.id_demande
        and (d.id_client = (select auth.uid()) or d.id_coach = (select auth.uid()))
    )
  );

-- ---------------------------------------------------------------------
-- Favoris (RG19) : privés.
-- ---------------------------------------------------------------------
create policy "favori : les miens" on public.favori
  for all to authenticated
  using (id_client = (select auth.uid())) with check (id_client = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Consultations (RG20) : tout le monde peut en enregistrer une sur une vitrine publiée,
-- seul le coach concerné (et l'admin) peut les lire, pour ses statistiques.
-- ---------------------------------------------------------------------
create policy "consultation : enregistrer" on public.consultation
  for insert to anon, authenticated
  with check (
    public.vitrine_publiee(id_coach)
    and (id_utilisateur is null or id_utilisateur = (select auth.uid()))
  );

create policy "consultation : lire mes statistiques" on public.consultation
  for select to authenticated
  using (id_coach = (select auth.uid()) or (select public.est_admin()));

-- ---------------------------------------------------------------------
-- Signalements (RG21)
-- ---------------------------------------------------------------------
create policy "signalement : envoyer" on public.signalement
  for insert to authenticated
  with check (id_auteur = (select auth.uid()) and statut_signalement = 'ouvert');

create policy "signalement : lire les miens ou admin" on public.signalement
  for select to authenticated
  using (id_auteur = (select auth.uid()) or (select public.est_admin()));

create policy "signalement : traiter (admin)" on public.signalement
  for update to authenticated
  using ((select public.est_admin()));

-- ---------------------------------------------------------------------
-- Stockage des fichiers
-- - "justificatifs" : PRIVÉ (diplômes, cartes pro). Visible par le coach et l'admin seulement.
-- - "medias" : public (photos de profil et de galerie).
-- Chaque coach range ses fichiers dans un dossier à son id : <id>/fichier.pdf
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('justificatifs', 'justificatifs', false), ('medias', 'medias', true)
on conflict (id) do nothing;

create policy "justificatifs : déposer dans mon dossier" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'justificatifs' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "justificatifs : lire (propriétaire ou admin)" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'justificatifs'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.est_admin()))
  );

create policy "justificatifs : supprimer les miens" on storage.objects
  for delete to authenticated
  using (bucket_id = 'justificatifs' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "medias : déposer dans mon dossier" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'medias' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "medias : remplacer les miens" on storage.objects
  for update to authenticated
  using (bucket_id = 'medias' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "medias : supprimer les miens" on storage.objects
  for delete to authenticated
  using (bucket_id = 'medias' and (storage.foldername(name))[1] = (select auth.uid())::text);
