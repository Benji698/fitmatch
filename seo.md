# Jeudi — RTK et référencement

> Fichier de travail du TP (jour 4). Les sections **À TOI** se remplissent avec tes propres relevés
> (captures, chiffres, heures). Rien ici n'est un chiffre inventé : aucun volume de recherche n'est estimé.

Site : **https://fitmatch.fr** (adresse officielle, sans www ; `www.fitmatch.fr` redirige en 308).

---

## Partie 1 — RTK

### Consommation au départ — À TOI

- Session : … %
- Semaine : … %
- Heure : …

### A1 — RTK branché — À TOI

Commandes à taper dans le terminal : `rtk --version` puis `rtk init --show`.

```
FLAG-A1-<version>-claude
[ok] Hook: …
```

### B1 — Gains et abonnement — À TOI

Commandes : `rtk gain`, `rtk gain --quota -t pro`, et `/usage` dans Claude Code. Télémétrie coupée : `rtk telemetry disable`.

```
FLAG-B1-<nb de commandes>-<pourcentage arrondi>
```

---

## Partie 2 — Être trouvé sur Google

### Mots du client

Cinq expressions tirées de `docs/idee.md`. Le « client » qui paie, c'est **le coach** : ce sont ses mots à lui.

1. trouver des clients coach sportif
2. se faire connaître coach indépendant
3. remplir son planning coach
4. coach sportif sans clients / créneaux vides
5. plateforme pour coach sportif

### D1 — Mots-clés

**Méthode** : navigation privée sur google.fr (suggestions, « Autres questions posées », « Recherches associées »),
puis Google Trends (France, 12 derniers mois, jusqu'à 5 expressions comparées), puis lecture des 10 premiers résultats.

| Expression | Trouvée dans | Intention | En tête aujourd'hui | Décision |
|---|---|---|---|---|
| trouver des clients coach sportif | Suggestions Google, Trends (jaune) | Coach qui cherche des clients (guide, solution) | Blogs : Linkup Coaching, Smart Sports Coaching, Promealplan, Les Coachs Français, Domicil'Gym | **Principal** |
| coach sportif indépendant | Suggestions Google, Trends (rouge) | Mixte : métier, statut, recherche de coach | Non relevé | **Secondaire** (dans le title) |
| application coach sportif | Trends (vert) | Coach ou client qui cherche un outil | Non relevé | **Secondaire** |
| trouver des clients en tant que coach sportif | Suggestions Google | Question : « comment faire ? » | Mêmes blogs (articles « comment… ») | **Question pour B3** |
| trouver des clients coaching sportif | Suggestions Google | Coach qui cherche des clients | Non relevé | **Secondaire** |
| devenir coach sportif | Trends (bleu, la plus recherchée des 4) | Personne qui veut se former au métier | Non relevé | Écartée : pas encore coach, donc pas encore client de FitMatch |
| coach sportif indépendant salaire / offre d'emploi | Suggestions Google | Chercheur d'emploi, curiosité sur le métier | Non relevé | Écartée : ne cherche pas de clients |
| trouver des clients coach de vie | Suggestions Google (2 fois) | Coach en développement personnel | Non relevé | Écartée : autre métier, hors cible |
| coach sportif privé autour de moi | Suggestions Google | **Client final** qui cherche un coach | Non relevé | Gardée pour plus tard (pages côté client, V2) |

Ce que montrent les relevés :
- **Google Trends** (France, 12 mois) : les courbes retombent souvent à zéro, donc ces recherches sont **rares**.
  C'est de la longue traîne : peu de volume, mais peu de concurrence, plus accessible pour un site neuf.
- **Résultats Google** : les 5 premiers sont des **articles de blog** de petits sites, pas de géant national.
  L'un d'eux (Les Coachs Français) a exactement le titre provisoire de FitMatch, « Trouver des clients quand on est
  coach sportif » : il fallait se démarquer.
- **« Autres questions posées »** : pas affiché pour ces recherches (Google le remplace souvent par le résumé IA).

- **Mot-clé principal (accueil)** : trouver des clients coach sportif
- **Trois secondaires** : coach sportif indépendant, application coach sportif, trouver des clients coaching sportif
- **Question pour la page de réponse (B3)** : Comment trouver des clients en tant que coach sportif ?
  (l'accueil présente l'offre, la page B3 répond comme un guide : deux intentions différentes, pas de concurrence entre elles)
- **Expression écartée et pourquoi** : « trouver des clients coach de vie » : un coach de vie fait du développement
  personnel, pas du sport ; FitMatch ne le cible pas. Aussi écartée : « devenir coach sportif », la plus recherchée,
  mais par des gens qui ne sont pas encore coachs.
- **Capture Google Trends** : `captures/trends.png`

### B2 — Ma page

| Balise | Avant | Après | Caractères |
|---|---|---|---|
| title | FitMatch | Coach sportif indépendant : trouve des clients \| FitMatch | 57 |
| meta description | *(absente : la page était une application d'une seule page)* | Coach sportif indépendant ? Trouve des clients près de chez toi : FitMatch montre ta vitrine à ceux qui cherchent ton sport, à ton prix. 9,99 € par mois. | 153 |
| h1 | *(six h1 sur la page)* | Des clients près de chez toi, qui cherchent exactement ce que tu proposes. | — |

Ce qui a changé techniquement : passage du site en **rendu statique** (chaque page a son propre HTML,
avec `lang="fr"`, title, description, canonical et balises og:), un seul h1 et des h2 pour les sections,
`noindex` sur /merci.

- Correction de l'audit refusée et pourquoi : …

```
FLAG-B2-<7 caractères du commit>
```

### A2 — robots.txt et sitemap.xml

- Adresse officielle : `https://fitmatch.fr` (sans www) ; `www.fitmatch.fr` → redirection 308 vers `fitmatch.fr`.
- Sortie de `curl -s https://fitmatch.fr/robots.txt` :

```
User-agent: *
Allow: /

Sitemap: https://fitmatch.fr/sitemap.xml
```

```
FLAG-A2-1-37e949d
```

### C1 — Diagnostic des 5 extraits — À TOI

| Extrait | Problème ? | Étape bloquée (explorer / indexer / classer) | Correction |
|---|---|---|---|
| 1. robots.txt `Disallow: /` | | | |
| 2. `noindex` sur index.html | | | |
| 3. canonical vers panerio.vercel.app | | | |
| 4. sitemap avec `localhost:3000` | | | |
| 5. robots.txt `Sitemap: https://lokalo.xyz/sitemap.xml` | | | |

### A3 — Search Console et Bing — À TOI

- Type de propriété : **Domaine** (vérifiée par un enregistrement TXT chez OVH).
- Sitemap : `https://fitmatch.fr/sitemap.xml` → **Opération effectuée, 1 page découverte**.
- Remarque : Search Console affichait un ancien sitemap de 16 pages (février-mars 2026), laissé par
  le précédent propriétaire du domaine. Sitemap renvoyé, accès vérifiés.
- Bing Webmaster Tools : site vérifié par un enregistrement CNAME, sitemap soumis. Capture : `captures/bing.png`

```
FLAG-A3-1-<HHMM de la demande d'indexation>
```

### B3 — Page de réponse — à venir

### D2 — Liens — à venir

### B4 — Audit et publication — à venir
