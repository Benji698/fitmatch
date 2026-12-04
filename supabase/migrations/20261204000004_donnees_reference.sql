-- =====================================================================
-- FitMatch — Migration 4 : données de référence
-- Catégories, publics, lieux et disciplines de départ.
-- Les coachs pourront proposer d'autres disciplines (RG04).
-- =====================================================================

insert into public.categorie (libelle_categorie) values
  ('Sport et forme'),
  ('Corps et esprit'),
  ('Sports de combat'),
  ('Bien-être et soins'),
  ('Nutrition');

insert into public.public_cible (libelle_public) values
  ('Débutants'),
  ('Sportifs confirmés'),
  ('Seniors'),
  ('Femmes enceintes'),
  ('Post-partum'),
  ('Enfants et ados'),
  ('Personnes en surpoids'),
  ('Rééducation et reprise');

insert into public.lieu_exercice (libelle_lieu) values
  ('À domicile'),
  ('En cabinet'),
  ('En salle'),
  ('En extérieur'),
  ('En visio');

-- Les disciplines de départ, rangées par catégorie.
-- diplome_obligatoire = activité réglementée en France (RG17).
-- Encadrer contre rémunération une activité physique ou sportive demande un diplôme
-- et une carte professionnelle (Code du sport, art. L212-1) : les sports sont donc à "true".
-- Le yoga, le pilates, la méditation et le bien-être non thérapeutique ne sont pas réglementés.
-- ⚠️ À faire relire par quelqu'un du métier avant le lancement.
insert into public.discipline (libelle_discipline, statut_discipline, diplome_obligatoire, id_categorie)
select d.libelle, 'validee', d.reglementee, c.id_categorie
from (values
  ('Musculation', true, 'Sport et forme'),
  ('Coaching sportif', true, 'Sport et forme'),
  ('Remise en forme', true, 'Sport et forme'),
  ('Course à pied', true, 'Sport et forme'),
  ('CrossFit', true, 'Sport et forme'),
  ('Préparation physique', true, 'Sport et forme'),
  ('Yoga', false, 'Corps et esprit'),
  ('Pilates', false, 'Corps et esprit'),
  ('Méditation', false, 'Corps et esprit'),
  ('Stretching', false, 'Corps et esprit'),
  ('Boxe anglaise', true, 'Sports de combat'),
  ('Kickboxing', true, 'Sports de combat'),
  ('Self-défense', true, 'Sports de combat'),
  ('Drainage lymphatique', false, 'Bien-être et soins'),
  ('Massage bien-être', false, 'Bien-être et soins'),
  ('Kinésithérapie', true, 'Bien-être et soins'),
  ('Ostéopathie', true, 'Bien-être et soins'),
  ('Diététique', true, 'Nutrition'),
  ('Conseil en nutrition', false, 'Nutrition')
) as d (libelle, reglementee, categorie)
join public.categorie c on c.libelle_categorie = d.categorie;
