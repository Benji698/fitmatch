# Carnet de projet avec Claude Code

Garde un exemplaire vierge. Pour chaque projet, duplique ce fichier dans son dossier sur ton Mac et conserve le nom **Carnet-Claude-Code.md**. Il accompagne le guide *Créer et publier une application*. Tu peux l’utiliser seul. Les premières sections se remplissent au fil du projet. Les modèles et prompts de la deuxième partie restent disponibles pour les prochaines sessions.

Dans l’application Claude pour Mac, ouvre une session **Code locale** et sélectionne ce dossier. Claude peut ainsi travailler sur le projet qui se trouve sur ton Mac. [Claude Code sur ordinateur](https://code.claude.com/docs/en/desktop)

**Repères rapides.** Les sections 1 et 2 contiennent l’état de ton projet. La section 3 regroupe les messages à copier, les sections 4 à 6 les agents, skills et dépôts, et les sections 7 à 10 les preuves, la sortie et le suivi. En cours de développement, demande à Claude de lire le tableau de bord et la section qui correspond au ticket du jour. Les autres messages restent des exemples pour une prochaine étape.

## Premier message à copier dans Claude Code

> Lis Carnet-Claude-Code.md dans le dossier ouvert. Nous commençons au cadrage. Mon idée est [idée] pour [public]. Je travaille sur MacBook Air M4 avec un iPhone 17 Pro et je débute. Pose-moi au plus trois questions qui changent réellement le produit. Aide-moi à choisir l’action centrale, les appareils cibles et le périmètre de la V1. Rédige le brief à partir de mes réponses. Je veux ensuite essayer une maquette cliquable sur mon Mac avant de lancer le développement.

Si tu reprends un projet existant, utilise cette entrée.

> Lis ce carnet, le README, les consignes déjà présentes et l’historique Git récent. Distingue la vision du produit, ce qui fonctionne déjà et ce qui reste à faire. Résume-les en français et propose le prochain test concret. Préserve mon travail et montre-moi toute fusion nécessaire avec un fichier existant.

## 1. Mon brief produit

| Question | Ma réponse |
|---|---|
| Pour qui et dans quelle situation ? | **Le coach sportif ou bien-être indépendant qui démarre** (yoga, pilates, préparation physique, sophrologie…), souvent en micro-entreprise. C'est lui qui paie. De l'autre côté, **le client** cherche gratuitement un coach près de chez lui et dans son budget. |
| Quelle difficulté ou quelle envie revient souvent ? | Un bon coach a du mal à se faire connaître des clients près de chez lui. Résultat : des créneaux vides et des mois de revenus faibles. Phrase du pitch : « Être un bon coach ne suffit pas à remplir ton planning. » |
| Comment la personne s’en sort-elle aujourd’hui ? | La débrouille : page Instagram, bouche-à-oreille, annuaires, plateformes de réservation. Les 3 concurrents et leurs prix restent **à toi** (`docs/idee.md`, preuve 3). |
| Quel geste doit-elle accomplir dans l’app ? Quel bénéfice en retire-t-elle ? | **Client** : répondre à 5 questions (objectif, discipline, budget, lieu, disponibilités), voir les coachs classés par compatibilité, puis contacter le bon. **Coach** : publier sa vitrine (diplômes, formules, avis) et recevoir des demandes de clients qui lui correspondent. |
| Quel exemple réel ou entretien justifie ce choix ? | **À toi.** Il y a une capture Google Trends (`captures/trends.png`), mais sa conclusion n'est pas écrite. Aucune citation ni aucun entretien n'est encore consigné (`docs/idee.md`, preuves 1 et 2). |
| Quelle fonction est indispensable en V1 ? Qu’est-ce qui attendra ? | **V1 (Must)** : la page d'accueil pour les coachs avec liste d'attente, le matching client, la fiche coach (vitrine) et le paiement de l'abonnement en mode test (Stripe). **Ensuite** : favoris et demandes de contact (Should), filtres (Could). **Pas cette fois** : vrais comptes et Supabase en ligne, messagerie, applis sur les stores, vérification automatique des diplômes. |
| Quels appareils, tailles d’écran, orientations, langues et versions minimales vise-t-on ? | **Aujourd'hui** : le web (fitmatch.fr), pensé d'abord pour mobile (testé à 375 px de large), en français. **Plus tard** (cahier des charges) : iOS 16 et plus, Android 10 et plus, avec la même base de code Expo. L'orientation n'est pas encore décidée : portrait seulement, à confirmer. |
| À quoi reconnaîtrai-je que cette première version est utile ? | Un visiteur peut comprendre en 5 secondes ce que FitMatch apporte à un coach, essayer le matching comme un client, laisser son e-mail sur la liste d'attente et s'abonner en mode test. Indicateur à suivre : le nombre d'inscrits coachs sur la liste d'attente (objectif chiffré **à toi**). |
| Quel prix ou modèle tester ? Quelle limite de temps et de dépenses ? | **Abonnement coach à 9,99 €/mois** sans engagement, **2 mois offerts** au lancement, client gratuit. 1 000 € par mois = 101 coachs abonnés, soit environ 5 050 visiteurs coachs avec 2 % de conversion. Commission Stripe à vérifier (flag D2). Le budget et le temps disponibles sont **à toi**. |

**Exemple pour te lancer.** Une personne qui a trois minutes de trajet peut terminer une énigme et retrouver sa progression hors ligne. La V1 utilise quelques énigmes originales avec explications. Le classement entre amis et les comptes viendront si les joueurs en expriment le besoin. Pour un jeu en temps réel, remplace l’énigme par une boucle « jouer, comprendre le résultat, rejouer ». Pour un SaaS, remplace-la par une opération métier de bout en bout.

## 2. Tableau de bord à garder à jour

| Repère | État du projet |
|---|---|
*Mis à jour le 13 décembre 2026.*

| Repère | État du projet |
|---|---|
| Étape actuelle et prochain résultat à montrer | Le jury du TP (7/12/2026) est passé, mais son résultat n'est pas noté ici (**à toi**). Prochaine étape : coder l'**espace coach**. Premier résultat à montrer : un coach voit les demandes reçues et peut les accepter ou les refuser (ticket F-01 ci-dessous). |
| Technologie retenue et raison | **Expo SDK 58 + Expo Router** (React Native 0.88). Une seule base de code pour le web, iOS et Android, avec des essais immédiats sur téléphone. Le site web est hébergé sur **Vercel** (mise en ligne automatique depuis `main`). **Supabase** est prévu pour les comptes et la base de données, mais pas encore branché : l'app tourne en **mode démo** (`supabaseConfigure` vaut `false`). Paiement : **Stripe en mode test**, via un lien de paiement. |
| Risque principal et plus petit test pour le lever | **La place de marché démarre vide** : un coach ne paie que s'il y a des clients, et les clients ne viennent que s'il y a des coachs. Plus petit test : obtenir de vraies inscriptions de coachs sur la liste d'attente (Formspree), avec un objectif chiffré **à toi**, avant de développer les vrais comptes. |
| Projet local, branche, dernier commit validé | `BTS SIO/PROJET/FitMatch`, branche `main`, dernier commit `007b284` (« Préparation du jury : démo sans compte… »), en ligne sur https://fitmatch.fr. Dépôt GitHub public `Benji698/fitmatch`. Ne sont **pas** dans Git : ce carnet, `captures/Sitemap.png` et le dossier `video/`. Ce dossier contient un morceau de musique protégé : il ne doit pas aller dans le dépôt public. |
| Commandes de lancement, de compilation et de test | Dans `mobile/` : `npx expo start --web` (site en local), `npx tsc --noEmit` (vérification des types), `npx expo lint` (lint), `npx expo export --platform web` (compilation web, comme sur Vercel). Il n'y a pas encore de tests automatisés. Dans `video/` : `npx remotion render src/index.ts FitMatch out/fitmatch.mp4`. Il n'y a pas encore de README.md. |
| Appareils et versions testés | Navigateur de bureau, affichage mobile à 375 px et Chrome headless (captures), sur le site en ligne. L'essai sur ton iPhone 17 Pro n'est pas consigné (**à toi**). L'app native n'a été essayée ni sur iOS ni sur Android. |
| Ce qui marche aujourd’hui | **Côté client** (en ligne, mode démo) : accueil, recherche et filtres, matching en 5 questions puis coachs classés, fiche coach (onglets, favoris), demande de contact, « Mes demandes ». **Page d'accueil pour les coachs** : promesse, prix, FAQ, liste d'attente (Formspree), bouton d'abonnement vers Stripe en mode test, puis page Merci. **Référencement** : title, description, canonical, robots.txt et sitemap. **Style** « Argile ». **Vidéo** de présentation (Remotion), en deux versions : une libre de droits, une pour la classe. |
| Restes à tester ou décisions à prendre | **Côté coach** : les 14 écrans `pro/…` existent mais sont des écrans provisoires. La conclusion Google Trends et la preuve terrain sont à écrire. La meta description Google dit encore « ton sport ». L'offre est formulée de deux façons (« au lancement » et « pour les inscrits de la liste d'attente »). `fitmatch-mobile.vercel.app` ne redirige pas vers fitmatch.fr. Le paiement de test Stripe et ses captures de secours ne sont pas consignés. Il faut aussi décider si `video/` va dans le `.gitignore`. |
| Personnes disponibles pour un essai, profil et matériel | **À toi** : 1 ou 2 coachs de ton entourage, plus des camarades de classe dans le rôle des clients. |
| Prochaine démonstration ou date de bêta visée | **À toi.** |

### Les étapes à cocher avec leur preuve

- [ ] Une personne concernée a décrit le problème ou joué au premier prototype. *Aucun entretien ni citation consigné (preuve 1 de `docs/idee.md`).*
- [x] Le brief, les exclusions de la V1 et le critère de réussite sont écrits. *Preuve : section 1 de ce carnet, `docs/idee.md` (MoSCoW et « lundi prochain, un visiteur doit pouvoir… »).*
- [ ] Les écrans, leur navigation et les états vides ou en erreur ont été essayés sur une maquette. *Navigation écrite dans `docs/navigation.md`, maquettes visuelles faites (canevas « style Argile »). Le côté coach n'a jamais été essayé.*
- [x] La technologie est choisie et la première version se lance sur l’appareil cible ou dans son navigateur. *Preuve : https://fitmatch.fr répond (vérifié avant le jury, toutes les routes en 200).*
- [x] Le dépôt permet de retrouver la dernière version validée et de la relancer. *Preuve : GitHub `Benji698/fitmatch`, commit `007b284`, déploiement Vercel depuis `main`.*
- [ ] Une fonctionnalité complète fonctionne, données comprises, et a été essayée depuis une installation neuve. *Le matching marche de bout en bout en mode démo, mais sans vraie base de données (données gardées dans le navigateur). À cocher quand Supabase sera branché.*
- [ ] Les licences, données, permissions et éventuels achats ont été vérifiés. *Stripe uniquement en mode test, mention RGPD sur la liste d'attente. Licences des polices (Google Fonts) et musique de la vidéo à consigner dans le registre de la section 7.*
- [ ] Les tests du parcours, de l’accessibilité et de la mise à jour ont un résultat consigné. *Contrastes du thème vérifiés à 4,5:1, `tsc` et lint passent. Pas encore de tests automatisés.*
- [ ] Des personnes extérieures ont essayé la version candidate sur le matériel annoncé.
- [ ] La fiche, la version et le support sont prêts pour le canal choisi.
- [ ] La version publique a été essayée. Le suivi des erreurs, du coût et des retours est en place.

### Mon premier ticket

| Champ | Ticket F-01 |
|---|---|
| Ticket et objectif visible | F-01 · Le coach voit ses demandes reçues et y répond (espace coach, lot 1) |
| Point de départ | Le site en mode démo (sans compte). Le coach de démo est Léa Martin. Le stockage local contient une demande envoyée depuis sa fiche côté client. |
| Critère 1 | Sur `/pro/demandes`, la demande envoyée côté client apparaît, avec le prénom, l'objectif et le message. |
| Critère 2 | Sur le détail de la demande, « Accepter » ou « Refuser » change le statut, et ce statut reste le même après un rechargement de la page. |
| Critère 3 | Sans aucune demande, l'écran affiche un état vide clair qui invite à partager sa vitrine. L'écran reste lisible à 375 px de large. |
| En dehors du ticket | Vrais comptes, Supabase, notifications, messagerie, modification de la vitrine (lot 2), inscription du coach (lot 3). |
| Preuve automatique | 13/12/2026, branche `espace-coach` (pas encore commitée) : `npx tsc --noEmit` → « No errors found », code 0 ; `npx expo lint` → code 0. |
| Preuve manuelle | **Faite par Claude** (13/12/2026), sur le site en local (`localhost:8081`), navigateur du Mac à 375 × 812, stockage vidé au départ. Critère 1 ✅ : la demande « Test F-01 » envoyée à Léa côté client apparaît en tête de `/pro/demandes`, même après un rechargement complet. Critère 2 ✅ : « Accepter », puis rechargement de la page : le statut reste « Acceptée ». Côté client, la même demande passe à « Acceptée · rendez-vous à fixer ». Critère 3 ⚠️ : l'état vide d'un filtre (« Rien dans cette catégorie ») est vérifié. L'état « Aucune demande » est codé, mais on ne peut pas le voir en démo, car les 3 clients fictifs sont toujours là. **Sur iPhone (13/12/2026, Safari, site du Mac via le Wi-Fi à `http://192.168.1.75:8081`)** : les demandes reçues s'affichent ✅ ; accepter puis recharger, la demande est bien dans « Acceptées » en **onglet normal** ✅. En **navigation privée**, l'acceptation est perdue au rechargement : c'est une limite connue du mode démo, sans compte (stockage local temporaire). Elle disparaîtra avec Supabase. Refuser Camille D., avec la confirmation, fonctionne aussi ✅. Un double appui rapide sur « Accepter la demande » compte pour un seul appui ✅. Avec une grande taille de texte, les écrans restent lisibles et les boutons accessibles ✅. Modèle d'iPhone et version d'iOS à noter. |
| Décision | **Validé** le 13/12/2026 (Mac et iPhone). Seule réserve : l'état « Aucune demande » ne peut pas s'afficher en démo, à revoir quand Supabase sera branché. Fichiers : `data/demandes.ts` (sauvegarde de la démo dans le stockage local), `data/demandes-recues.ts` (nouveau), `components/carte-demande-recue.tsx` (nouveau), `app/pro/(onglets)/demandes.tsx`, `app/pro/demande/[id].tsx`, `app/_layout.tsx` (titre « Demande reçue »). |

## 3. Ce que tu peux dire à Claude à chaque étape

Remplace les crochets. Enchaîne ces demandes selon le projet et les résultats obtenus.

### Comprendre le besoin et vérifier le périmètre

> À partir de ma situation [description], propose trois questions d’entretien sur des comportements passés. Résume la V1 en un geste, un résultat et un indicateur. Classe le reste dans « plus tard ». Pour chaque hypothèse importante, donne le plus petit test possible.

### Choisir une technologie et un coût acceptable

> Mes utilisateurs sont [public], sur [plateformes]. Mon budget initial est [montant] et le temps disponible [durée]. Compare au plus deux choix réalistes pour mon Mac. Recommande-en un. Donne le coût fixe, le coût qui augmente avec l’usage, les contraintes de publication et un essai technique qui pourrait invalider ce choix. Indique les sources officielles pour les conditions qui changent.

### Concevoir des écrans et préparer les ressources

> Dessine d’abord le parcours [objectif] en noir et blanc. Donne les textes des boutons, les états normal, vide, en cours et en erreur. Fournis une prévisualisation interactive locale sur mon Mac en format téléphone et fenêtre tablette. Utilise des données fictives. Pour chaque ressource visuelle envisagée, précise son origine, sa licence et son rôle.

### Préparer le projet sur le Mac

> Inspecte le dossier actuel et les outils installés. Conserve les fichiers existants. Selon notre choix [technologie], prépare le minimum permettant d’ouvrir un premier écran. Écris dans README.md les actions exactes pour lancer le projet, choisir le simulateur et essayer sur l’appareil réel. Pour une action que je dois faire dans Xcode, donne le menu et ce que je dois voir.

### Préparer les données et le travail technique

> Dessine la structure de mes données dans un petit tableau. Pour chaque donnée, indique qui la crée, où elle est stockée et qui peut la lire, la modifier ou la supprimer. Explique ce qui arrive sans réseau et après la mise à jour d’une version déjà installée. Propose un premier ticket qui teste la partie la plus incertaine.

### Réaliser un ticket

> Lis le ticket [identifiant] et les consignes du dépôt. Explique brièvement ton plan. Implémente uniquement ce résultat, réutilise ce qui existe et lance les contrôles pertinents. Donne-moi les commandes et résultats réels, la liste des fichiers touchés, ce qui reste à essayer et trois gestes sur mon appareil pour vérifier la fonctionnalité.

### Demander une revue indépendante

> Confie au sous-agent relecteur le ticket [identifiant], la liste des fichiers et le diff utile. Fais-lui relire le changement en lecture seule. Je veux les défauts observables, l’emplacement précis, leur conséquence et le test qui les confirmerait. Vérifie ses constats avant de proposer des corrections.

### Corriger un bug

> Sur [appareil et OS], avec la version [build], j’ai fait [gestes]. J’attendais [résultat]. J’ai obtenu [résultat]. Voici une capture ou un extrait de journal anonymisé [pièce]. Reproduis le problème si possible. Isole la cause, corrige-la et ajoute un test de régression adapté. Indique ce que tu as pu reproduire et ce que je dois confirmer sur mon appareil.

### Construire le premier niveau d’un jeu

> Sur [Godot ou Unity, version], travaille sur une seule scène de test. Je veux [action], une condition de victoire et de défaite, puis un bouton pour rejouer. Commence avec des formes simples. Donne-moi un protocole pour juger la lisibilité et la fluidité sur iPhone avant d’importer notre pack d’assets.

### Intégrer un vrai asset 2D ou 3D

> Voici le style, la caméra, l’échelle et le pack retenus [éléments]. Vérifie la licence et propose une fiche d’import avec la source modifiable, la taille, le format, le point d’ancrage, les collisions et la destination dans le projet. Intègre un seul objet sur une scène de test. Compare le rendu et mesure le coût en mémoire ou en temps d’image sur notre appareil de référence avant de décliner tout le pack.

### Relire un SaaS avant le premier client

> Sur la préproduction et avec deux équipes fictives, prépare les essais des rôles, de l’isolation des données et de la reprise après une coupure. Si nous facturons, utilise le mode de paiement d’essai et couvre paiement accepté, refusé, doublon de notification et annulation. Fournis le résultat réel pour chaque scénario et les étapes pour vérifier la restauration d’une sauvegarde de test.

### Préparer la bêta et la publication

> Prépare le dossier pour [TestFlight / App Store / Google Play / web]. Rapproche chaque exigence de la build et de nos preuves. Marque chaque élément « vérifié », « à faire » ou « sans objet » avec une raison. Rédige le texte de la fiche, le scénario des captures et les notes destinées aux testeurs ou à l’équipe de validation. Identifie les actions manuelles liées au compte. Prépare la soumission pour que je décide du moment de l’envoi.

### Reprendre demain et suivre la sortie

> Mets à jour le tableau de bord avec le dernier commit réellement testé, ce qui fonctionne, les questions ouvertes et un prochain ticket. Après publication, relie chaque incident à une version et à un parcours. Propose une correction et un moyen d’en mesurer l’effet à la mise à jour suivante.

## 4. Claude, sous-agent, skill ou dépôt

| Besoin | Quoi utiliser | Quand |
|---|---|---|
| Écrire la fonctionnalité, relancer les tests, tenir le contexte | Conversation principale | Pendant chaque ticket. Elle coordonne et conserve la décision finale. |
| Obtenir un second avis ciblé | Sous-agent relecteur | Avant de fusionner un changement touchant sauvegarde, achats, rôles ou plusieurs écrans. |
| Couvrir les usages du téléphone et de la tablette | Sous-agent recette-usage | Quand un parcours cliquable ou des captures sont disponibles, avant une bêta. |
| Répéter une méthode à la demande | Skill de projet | Pour écrire un ticket ou préparer la sortie avec le même format. |
| Étudier un mécanisme déjà réalisé | Dépôt d’exemples | Ouvre la démo correspondante à la version de ton outil, identifie le fichier utile et garde sa licence. |
| Ajouter une capacité externe réelle | Plugin ou connexion à un outil | Seulement si le besoin est identifié. Vérifie son éditeur, sa portée et ses permissions. Une maquette locale ou un simple ticket se font déjà dans le projet. |

Un sous-agent a son propre contexte et utilise le quota de Claude Code. Donne-lui le ticket et les éléments utiles. Deux relectures indépendantes peuvent travailler en parallèle. Garde un rédacteur par changement. Si un jour deux agents doivent modifier le projet en parallèle, confie-leur des tâches indépendantes, des branches et répertoires de travail distincts, puis teste l’intégration avant fusion. [Sous-agents de Claude Code](https://code.claude.com/docs/en/sub-agents)

## 5. Modèles de configuration locale

**Demande d’initialisation.** « À partir des modèles de la section 5 de Carnet-Claude-Code.md, crée le CLAUDE.md du projet en fusionnant les règles déjà présentes. Pour cette étape, active uniquement [relecteur / recette-usage / preparer-ticket / preparer-sortie]. Copie les blocs aux chemins indiqués. Garde les éléments non demandés dans le carnet pour plus tard. Dis-moi comment tester ce que tu as ajouté. »

Le Finder affiche les dossiers commençant par un point avec **Commande + Maj + .** Les fichiers sous **.claude/** concernent ce projet. Si un fichier existe, relis les règles avec Claude avant de les combiner. [Mémoire de projet](https://code.claude.com/docs/en/memory) · [Skills de projet](https://code.claude.com/docs/en/skills)

### Fichier CLAUDE.md

~~~markdown
# Consignes du projet

Lis le tableau de bord de Carnet-Claude-Code.md à l’ouverture de la session. Retrouve dans README.md les commandes exactes du projet. Ces deux fichiers distinguent notre vision, l’état vérifié et le prochain ticket.

- Réponds en français. Traduis chaque décision technique importante en conséquence pour l’utilisateur.
- Suis l’étape active. Pendant le cadrage, travaille sur le brief. Pendant le prototypage, fournis un aperçu cliquable avec des données fictives.
- Traite un ticket à la fois, avec des critères observables. Explique les changements qui touchent les données, une dépendance, les permissions ou les coûts.
- Avant de modifier le dépôt, lis les fichiers concernés et respecte le travail existant. Préserve les données créées par les anciennes versions.
- À la fin du ticket, donne les fichiers touchés, les commandes réellement exécutées, leur résultat et le test manuel restant. Une absence de résultat reste « à tester ».
- Utilise les environnements et comptes de test pour expérimenter. Les clés privées, certificats et données de clients restent hors des prompts et du dépôt.
- Le propriétaire décide des frais, des actions sur les données de production, de l’envoi aux boutiques et de la publication.
- À la fin d’une séance, mets à jour le prochain ticket et la dernière version validée.
~~~

### Fichier .claude/agents/relecteur.md

~~~markdown
---
name: relecteur
description: Relit un changement ciblé et signale les régressions observables avant une fusion.
tools: Read, Glob, Grep
---

Travaille en lecture seule. Lis le ticket, la liste des chemins et le diff transmis par la conversation principale. Si le diff manque, demande-lui les éléments nécessaires et garde tes conclusions conditionnelles.

Compare les changements aux critères du ticket et au comportement attendu pour les données existantes. Cherche les erreurs de logique, les régressions, les contrôles d’accès manquants et les tests utiles sur le périmètre demandé.

Rends au plus cinq constats. Donne le fichier et l’emplacement, le scénario utilisateur, l’impact et le test qui confirmerait chaque constat. Sépare les faits observés des hypothèses. Si tout paraît cohérent sur ce périmètre, indique ce que tu as pu lire et les limites de la revue. Les tests à exécuter reviennent à la conversation principale.
~~~

### Fichier .claude/agents/recette-usage.md

~~~markdown
---
name: recette-usage
description: Prépare les essais de parcours, de mise en page et d’accessibilité pour un produit en bêta.
tools: Read, Glob, Grep
---

Lis le brief, le parcours cible, les appareils annoncés, les captures disponibles et leurs dimensions. Conçois cinq scénarios prioritaires avec état de départ, gestes, résultat attendu et appareil conseillé. Couvre le retour ou la reprise, une erreur réaliste et l’accessibilité du geste principal.

Indique la source d’un constat visuel et les limites d’une capture. Un scénario prévu reçoit « à tester ». Attribue « validé » uniquement à un résultat documenté pour une version et un appareil identifiables. Rends la liste à la conversation principale et à la personne chargée des essais.
~~~

### Fichier .claude/skills/preparer-ticket/SKILL.md

~~~markdown
---
name: preparer-ticket
description: Transforme une demande produit en un ticket réalisable et vérifiable.
disable-model-invocation: true
---

Lis le brief et le tableau de bord dans Carnet-Claude-Code.md. Le sujet du ticket est « $ARGUMENTS ».

Propose un résultat visible, deux ou trois critères de réussite, le périmètre exclu, le plus petit changement plausible et un essai manuel sur la plateforme cible. Signale la décision qui manque si elle empêche de définir le résultat.

Rends le ticket en français dans la conversation. La mise en œuvre fait l’objet d’une demande distincte.
~~~

### Fichier .claude/skills/preparer-sortie/SKILL.md

~~~markdown
---
name: preparer-sortie
description: Prépare une revue de version pour TestFlight, une boutique ou un déploiement web.
disable-model-invocation: true
---

Le canal demandé est « $ARGUMENTS ». Lis la version candidate et les preuves déjà consignées. Si le canal manque, demande lequel est visé. Consulte les exigences officielles en vigueur quand elles sont accessibles et marque celles qui restent à vérifier.

Couvre dans un tableau la compilation, le parcours principal, les mises à jour et données, l’accessibilité, le paiement si applicable, la confidentialité, les droits des médias, la distribution, l’assistance et le suivi. Pour chaque ligne, indique la preuve, son statut et la personne qui peut lever un blocage.

Classe les éléments en « vérifié », « à faire » et « sans objet » avec une raison. Termine par une recommandation argumentée et les gestes manuels pour le propriétaire. Cette procédure se limite à préparer la décision de publication.
~~~

**Essai des modèles.** Dans le projet où les fichiers ont été créés, tape **/preparer-ticket Retrouver ma progression après fermeture**, puis **/preparer-sortie TestFlight** quand une version existe. Dans Claude Code, demande « Confie ce ticket et ces fichiers au sous-agent relecteur ». Le premier résultat attendu est un ticket, le deuxième une checklist avec des preuves, le troisième une revue en lecture seule. Si une commande manque, vérifie le nom, les chemins et le dossier ouvert. Selon la version de Claude Code, rouvre une session locale après avoir ajouté les fichiers. [Documentation des agents](https://code.claude.com/docs/en/sub-agents) · [Documentation des skills](https://code.claude.com/docs/en/skills)

## 6. Dépôts et ressources externes à choisir selon le projet

| Si tu développes… | Mon choix et sa provenance | Comment l’essayer |
|---|---|---|
| Une app native iPhone et iPad | **SwiftUI Pro**, skill communautaire de Paul Hudson. **Food Truck**, exemple publié par Apple pour WWDC22. | Demande une revue de ta première vue SwiftUI. Étudie la navigation du sample séparément et vérifie les API disponibles sur tes OS cibles. [SwiftUI Pro](https://github.com/twostraws/SwiftUI-Agent-Skill) · [Food Truck](https://github.com/apple/sample-food-truck) |
| Une app Expo pour iOS et Android | **expo/skills**, collection publiée par l’équipe Expo. | Compare ton projet à sa procédure pour une première version de développement. [Dépôt Expo](https://github.com/expo/skills) · [Installation officielle](https://docs.expo.dev/skills/) |
| Un SaaS React ou Next.js | **vercel-labs/agent-skills**, publié par Vercel. La skill ciblée se nomme **vercel-react-best-practices**. | Choisis une page lente, réalise une mesure initiale, applique une recommandation justifiée puis mesure à nouveau. [Dépôt Vercel](https://github.com/vercel-labs/agent-skills) · [Fichier de la skill](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md) |
| Un jeu Godot | **godotengine/godot-demo-projects**, démonstrations du projet Godot. | Ouvre un exemple tactile ou 2D depuis la branche correspondant à ta version stable. Étudie une scène et garde la licence avec tout contenu réutilisé. [Démos Godot](https://github.com/godotengine/godot-demo-projects) |
| Ton jeu Unity existant | **Documentation Unity** et **Unity Learn** pour la version utilisée. | Essaie l’export iOS d’une scène existante et le toucher sur appareil. Une skill supplémentaire devient intéressante lorsqu’elle résout un besoin identifié du projet. [Préparation iOS](https://docs.unity3d.com/6000.0/Documentation/Manual/ios-environment-setup.html) · [Unity Learn](https://learn.unity.com/) |
| Une procédure d’équipe récurrente | **anthropics/skills** donne des exemples. **anthropics/claude-plugins-official** est un catalogue géré par Anthropic et peut référencer des éditeurs tiers. | Étudie la structure d’un exemple ou le plugin précis qui répond au besoin. Vérifie sa licence, son éditeur et ses permissions. [Exemples](https://github.com/anthropics/skills) · [Catalogue](https://github.com/anthropics/claude-plugins-official) |

### Deux installations facultatives, selon le projet

Les lignes commençant par une barre oblique vont dans la conversation locale de **Claude Code**. Choisis l’extension qui correspond à la technologie retenue. La documentation du dépôt reste le point de référence si une commande évolue.

**Projet Expo.** Si le plugin manque et que tu souhaites l’utiliser, sa documentation indique la commande suivante. [Procédure Expo](https://docs.expo.dev/skills/)

~~~text
/plugin install expo@claude-plugins-official
~~~

**Projet SwiftUI.** Le dépôt de Paul Hudson donne ces deux commandes à saisir l’une après l’autre. Demande ensuite une revue ciblée de ton écran principal. [Procédure SwiftUI Pro](https://github.com/twostraws/SwiftUI-Agent-Skill)

~~~text
/plugin marketplace add twostraws/SwiftUI-Agent-Skill
/plugin install swiftui-pro@swiftui-agent-skill
~~~

**Portée et retour arrière.** Dans la gestion des plugins, choisis la portée projet lorsque proposée. Pour fixer explicitement la portée avec l’outil en ligne de commande, demande à Claude de lancer dans le dossier du projet l’une des commandes ci-dessous, à la place de l’installation interactive. Pour SwiftUI, ajoute d’abord le catalogue de l’auteur comme indiqué plus haut. La portée du catalogue et celle de l’activation du plugin peuvent différer. [Gestion des plugins et portées](https://code.claude.com/docs/en/plugins/install)

~~~sh
claude plugin install expo@claude-plugins-official --scope project
~~~

~~~sh
claude plugin install swiftui-pro@swiftui-agent-skill --scope project
~~~

Demande à Claude d’identifier la configuration modifiée et de te montrer comment désactiver l’extension dans ce projet. Pour une skill locale relue, place le dossier complet, références comprises, sous **.claude/skills/**. Enregistre l’état du projet avant de changer sa configuration et note le tag ou le commit choisi.

**Avant d’importer depuis GitHub, copie ceci.**

> Pour [URL et usage], indique si c’est une bibliothèque à intégrer, un plugin, une skill ou un exemple à lire. Identifie l’éditeur, la licence, la date ou le commit, la compatibilité avec notre outillage et les scripts, hooks, serveurs externes ou accès demandés. Dis quels fichiers changeraient dans mon projet et comment revenir en arrière. Recommande l’action la plus simple pour notre ticket.

### Où concevoir les écrans et trouver les assets

| Recherche | Point de départ et usage |
|---|---|
| Observer un parcours réel | Cherche « onboarding », « search » ou « checkout », puis note le problème que résout un écran. Étudie le parcours et redessine-le avec tes propres contenus. [Mobbin](https://mobbin.com/) |
| Maquetter un écran Apple | Duplique un kit iOS ou iPadOS pour Figma et assemble les composants. [Apple Design Resources](https://developer.apple.com/design/resources/) · [Figma Templates](https://www.figma.com/templates/) |
| Réaliser les composants | Utilise les contrôles natifs SwiftUI, une bibliothèque adaptée à React Native ou des composants React pour le web. [SwiftUI](https://developer.apple.com/documentation/swiftui) · [React Native Paper](https://oss.callstack.com/react-native-paper/) · [shadcn/ui](https://ui.shadcn.com/docs) |
| Trouver ou créer un asset 2D | Commence par un pack cohérent. Vérifie la perspective, la taille et la licence. Dessine les variantes nécessaires dans Piskel. [Kenney](https://kenney.nl/assets) · [itch.io](https://itch.io/game-assets) · [Piskel](https://www.piskelapp.com/) |
| Modéliser ou récupérer un élément 3D | Crée ou simplifie le modèle dans Blender. Pour des textures et modèles CC0, consulte Poly Haven. Exporte dans le format prévu par ton moteur et teste l’objet sur téléphone. [Blender](https://www.blender.org/) · [Poly Haven](https://polyhaven.com/license) · [Importer une scène dans Godot](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/index.html) |
| Sonoriser une action | Garde le fichier d’origine, son auteur, la licence de ce son et les crédits éventuels. [Freesound](https://freesound.org/help/faq/#licenses) |

## 7. Registres à remplir aux bons moments

### Décisions et risques

| Date | Décision et motif | Hypothèse encore fragile | Petite expérience | Résultat et suite |
|---|---|---|---|---|
| […] | […] | […] | […] | […] |

### Ressources visuelles et audio

| Fichier ou pack | Auteur et lien | Licence et preuve archivée | Usage commercial / attribution | Écran ou scène |
|---|---|---|---|---|
| Exemple de pack 2D | [Tower Defense (Top-Down) · Kenney](https://kenney.nl/assets/tower-defense-top-down) | CC0 sur la fiche. Archiver la licence livrée au téléchargement. | Réutilisation commerciale permise par CC0 | Scène prototype |
| […] | […] | […] | […] | […] |

### Données, permissions et coûts

| Donnée ou service | Pourquoi ? | Où et combien de temps ? | Qui y accède ? | Suppression, refus ou plafond de coût |
|---|---|---|---|---|
| Exemple de progression locale | Reprendre une partie | Sur l’appareil, selon la politique du projet | Joueur sur cet appareil | Définir la remise à zéro dans les réglages |
| […] | […] | […] | […] | […] |

Pour une API payante, fais chiffrer **utilisateurs actifs × appels moyens × coût unitaire**, puis ajoute hébergement, stockage, distribution et support. Pour fixer un prix, regarde ce que paie déjà la cible et combien te coûte un utilisateur actif. Essaie un tarif avec quelques personnes avant d’ajouter une facturation complexe.

### Essais et anomalies

| Version / appareil | État initial et gestes | Attendu | Observé | Statut / correction |
|---|---|---|---|---|
| […] | […] | […] | […] | À tester |

Une bonne fiche d’anomalie contient aussi la fréquence, l’heure approximative, la dernière version qui fonctionnait et une capture ou un journal expurgé de toute donnée personnelle. Garde des jeux de données fictifs pour les démonstrations.

## 8. Liste de sortie par canal

**Commun à toutes les sorties**

- [ ] Identifier le commit, la version et les appareils ou navigateurs réellement vérifiés.
- [ ] Essayer l’installation neuve, la reprise et la mise à jour depuis la version précédente quand elle existe.
- [ ] Réunir les preuves pour confidentialité, licences de contenu, accessibilité et achats éventuels.
- [ ] Vérifier support, coût, remontée des erreurs et personne responsable du correctif.

**iPhone et iPad**

- [ ] Vérifier adhésion, Bundle ID, version, signature et numéro de build.
- [ ] Essayer sur iPhone réel et organiser un essai iPad réel lorsque l’app est annoncée pour iPad.
- [ ] Tester achats ou abonnements en environnement d’essai, si concernés.
- [ ] Distribuer la candidate sur TestFlight, recueillir les retours et identifier la build retenue.
- [ ] Préparer captures, textes, catégorie, âge, confidentialité, territoires, notes de validation et accès de démonstration si nécessaire.
- [ ] Vérifier les exigences du SDK au moment du dépôt, envoyer à App Review puis choisir la mise à disposition. [App Store Connect](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/) · [Exigences techniques](https://developer.apple.com/support/upcoming-requirements/)

**SaaS web**

- [ ] Vérifier domaine et HTTPS, production et préproduction, base de données, sauvegarde et restauration testée.
- [ ] Vérifier les droits avec deux comptes ou organisations de démonstration.
- [ ] Vérifier e-mails transactionnels, facturation et répétition des notifications si concernés.
- [ ] Confirmer que l’accueil public, l’aide et la confidentialité sont accessibles. Essayer le premier parcours sur le domaine public avec Safari mobile et le navigateur de bureau.
- [ ] Préparer une procédure de retour à la version stable compatible avec la base et désigner un responsable.

**Google Play, si Android fait partie du produit**

- [ ] Vérifier les conditions du compte et l’accès à un véritable appareil Android si Google le demande.
- [ ] Préparer le bundle signé, les captures, la section Sécurité des données et la fiche.
- [ ] Prévoir le test fermé requis pour les nouveaux comptes personnels concernés et déposer ensuite la demande d’accès en production.
- [ ] Installer la version distribuée et revérifier le parcours. [Inscription et frais](https://support.google.com/googleplay/android-developer/answer/6112435?hl=fr) · [Vérification d’appareil](https://support.google.com/googleplay/android-developer/answer/14316361?hl=fr) · [Test fermé](https://support.google.com/googleplay/android-developer/answer/14151465?hl=fr)

## 9. Petit lexique de travail

| Mot que Claude peut employer | Ce qu’il veut dire pour toi |
|---|---|
| MVP ou V1 | La plus petite version qui rend déjà le service promis à quelqu’un. |
| Wireframe / prototype | Le schéma d’un écran / un ensemble d’écrans que tu peux essayer. |
| Asset / sprite | Un élément de contenu, par exemple un son, une tuile ou une image de personnage. Un sprite est une image 2D affichée par le jeu. |
| Dépôt / commit / branche | Le projet suivi par Git / un point enregistré dans son historique / une ligne de travail à part. |
| Dépendance / SDK | Du code fourni par un tiers / un ensemble d’outils pour développer sur une plateforme ou un service. |
| Diff / demande de fusion | Ce qui a changé entre deux versions / la demande de relire puis d’intégrer un changement. |
| Build / préproduction | Une version assemblée du logiciel / un environnement d’essai proche du service public. |
| Ticket / recette | Un changement limité avec un résultat attendu / la vérification que le produit remplit ce qui était demandé. |
| Test unitaire / intégration / bout en bout | Une règle seule / plusieurs parties qui coopèrent / un parcours utilisateur complet. |
| API / webhook | Une interface pour demander un service / un message envoyé par un service à ton serveur lorsqu’un événement arrive. |
| Migration | Une modification du format des données qui doit conserver ce que les utilisateurs possèdent déjà. |
| Intégration continue | Un système qui relance automatiquement les contrôles du projet lorsqu’un changement est proposé. |

## 10. Notes après la sortie

| Version | Observation ou retour | Décision | Comment vérifier l’effet |
|---|---|---|---|
| […] | […] | […] | […] |

À la fin de chaque projet, écris ce que tu sais désormais faire seul, la décision que tu déléguerais différemment à Claude et la preuve que tu veux conserver dans ton portfolio.
