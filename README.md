# URGENCE REB · Serious game COREB

Prototype HTML5 d'un serious game pédagogique pour entraîner les équipes d'urgences à la prise en charge d'un patient suspect de **Risque Épidémique et Biologique (REB)**, conformément à la doctrine [COREB](https://www.coreb.infectiologie.com/) (procédure générique 5 étapes / 10 points-clés, SFMU 2018).

> Outil pédagogique, données fictives. Aucun jugement clinique réel ne doit être tiré de cet outil.

**Démo en ligne** https://jetpod.github.io/urgence-reb-serious-game/

## Aperçu

Deux modules jouables, deux rôles cliniques différents, pour couvrir le parcours du patient suspect REB aux urgences.

### Module 1 · Le Repérage
**Rôle** Infirmier(e) d'accueil et d'orientation (IOA)
**Étapes COREB** 1 · Dépister, 2 · Protéger
**Durée** ≈ 8 min · 6 patients à trier au SAU

Une garde de nuit. Six patients se présentent. Pour chacun, il faut poser les bonnes questions, prendre la bonne décision de classement et équiper patient + soignant. Score sur quatre axes : Vigilance, Protection, Délai, Pratiques.

### Module 2 · La Triade
**Rôle** Médecin sénior aux urgences
**Étapes COREB** 3 · Évaluer, 4 · Traiter, 5 · Alerter, 6 · Classer
**Durée** ≈ 10 min · 3 patients suspects REB

Trois patients déjà classés suspects par l'IOA. Évaluation qSOFA, prescription d'examens et de traitement, construction d'une transmission SBAR (SAED) et déclenchement de la triade COREB (SAMU + Infectiologue référent + ARS/CIRE) dans le bon ordre. Le module attribue 20 points à chacun des axes Évaluation, Traitement et Communication SBAR, 19 points à la chaîne d’alerte et 21 points au classement (7 points par classement juste). Le score de La Triade donne accès à la réussite dès 80/100 et à l’excellence dès 95/100. Choisir « Cas exclu » alors que « Reste suspect » ou « Cas possible » est attendu limite l’attestation à la participation. Le score obtenu reste affiché.

## Stack technique

- HTML5 / CSS3 / JavaScript vanilla, sans framework
- Charte visuelle emerald / teal (typographies General Sans + Cabinet Grotesk)
- Aucune dépendance externe, aucun build — ouvrez `index.html` dans un navigateur moderne

## Démarrage rapide

```bash
git clone https://github.com/<votre-utilisateur>/urgence-reb-serious-game.git
cd urgence-reb-serious-game
python3 -m http.server 8000
```

Puis ouvrez `http://localhost:8000` dans votre navigateur.

## Structure du projet

```
urgence-reb-serious-game/
├── index.html       # Écrans : accueil, module 1, module 2, debriefs
├── style.css        # Thème visuel + responsive (≤ 720 px)
├── game.js          # Logique Module 1 + helpers globaux
├── game2.js         # Logique Module 2
└── README.md
```

## Sources et références pédagogiques

- [COREB · Coordination opérationnelle risque épidémique et biologique](https://www.coreb.infectiologie.com/)
- [SFMU · Procédure générique COREB 10 points (PDF, 2018)](https://www.sfmu.org/upload/consensus/coreb-procgen_180501.pdf)
- [Procédure ARS / ESR (mise à jour 2020)](https://www.coreb.infectiologie.com/UserFiles/File/procedures/20200408-procgenvalidee30mai2018-majars-esr.pdf)
- [SPILF · qSOFA et Sepsis-3](https://www.infectiologie.com/UserFiles/File/spilf/atb/info-antibio/info-antibio-2016-06.pdf)
- [Prévention médicale · Outil SAED / SBAR](https://www.prevention-medicale.org/formations-outils-et-methodes/methodes-de-prevention/Approche-par-processus/sbar)

### Benchmarks serious games hygiène / IAS

- [CPias Normandie · JASPER](https://www.cpias-normandie.org/outils-du-cpias-normandie/jeu-serieux-jasper/serious-game-jasper,6473,14014.html)
- [CPias Occitanie · Itinéraires à risques](https://cpias-occitanie.fr/outils-cpias-occitanie/serious-game-itineraires-a-risques/)
- [Escape COVID-19 (PubMed 33242312)](https://pubmed.ncbi.nlm.nih.gov/33242312/)

## Statut du prototype

Version 0.2 · Modules 1 & 2 fonctionnels.

**À venir** Module 3 « La Filière » (rôle coordination du service, étapes 7 à 10 COREB) : orientation, transport sécurisé, prélèvements en triple emballage, supervision du déshabillage, traçabilité des contacts.

## Licence

[MIT](LICENSE) — utilisation libre y compris pédagogique, à condition de citer la source.

## Crédits

Conception et développement Dr Jean-Etienne Podik · 2026.
Toute contribution (issue, pull request, retour d'utilisation en formation) est bienvenue.

## Mesure d'audience

Le site public utilise Plausible (sans cookie) pour compter les pages vues, les démarrages et fins de chaque module et l'ouverture du mémo COREB. Aucun score, aucune réponse ni aucun identifiant n'est transmis. Voir [ANALYTICS.md](ANALYTICS.md).

## Chronomètres (v0.4)

Les chronomètres des trois modules sont désactivés pour le moment. Pour les réactiver, passer `window.REB_TIMERS_ENABLED = true` en tête de la section helpers de `game.js`.

Sans chronomètre : l'axe « Délai » du module 1 devient « Orientation » (points accordés pour une orientation juste) ; le module 2 n'a plus de finalisation automatique ; dans le module 3, les appels arrivent au fil des tâches validées, sans pénalité de délai ni bonus de rapidité, et la garde se termine une fois les 12 tâches faites et tous les appels traités.

## Banque de cas du module 1 (v0.5)

14 cas, dont 6 tirés au sort à chaque partie (3 ou 4 suspicions REB). Suspicions REB : Ebola Bundibugyo, Mpox clade I, MERS-CoV, diphtérie ORL, fièvre de Lassa, FHCC, grippe zoonotique A(H5N1), peste pulmonaire. Diagnostics différentiels : syndrome coronarien, gastro-entérite, céphalées, paludisme, dengue, rougeole (précautions air, hors REB COREB). Sources : fiches COREB diphtérie (24/09/2026), Lassa (31/07/2026), FHCC (31/03/2026), grippes zoonotiques (13/11/2025), fiche radar peste.

## Attestation de fin de parcours

Le module commun `attestation.js` propose, à la fin d'un module ou d'un parcours complet, une attestation nominative imprimable (A4 paysage, impression ou PDF via le navigateur). Elle n'affiche que le palier atteint, jamais le score :

- **Réussite avec excellence** : au moins 95 % de réponses adaptées, sans erreur critique ;
- **Réussite** : au moins 80 %, sans erreur critique (seuil de réussite) ;
- **Participation** : en dessous du seuil.

Signature : Dr Jean-Etienne Podik, EOH AHNAC. Mention : outil pédagogique à partir de cas fictifs, sans valeur de validation des compétences ni d'action de DPC. Le nom saisi reste sur l'appareil ; seul l'événement de palier est compté par Plausible, commun à tous les jeux du site (filtrer par page pour un jeu donné) :

```
Attestation · Participation
Attestation · Réussite
Attestation · Excellence
```

## Mode « procédure locale AHNAC » (v0.6)

Un sélecteur « Référentiel de jeu » sur l'écran d'accueil permet de jouer selon la doctrine nationale COREB (par défaut) ou selon la procédure du Groupe AHNAC « Infection à risque épidémique et biologique (REB). Conduite à tenir face à un cas suspect, patient arrivé inopinément aux urgences » (version 01, mai 2026). Le choix est mémorisé dans le navigateur ; l'URL `?mode=ahnac` force le mode local.

Fichiers : `mode.js` (sélection et mémorisation du mode) et `ahnac.js` (adaptations, appliquées au démarrage de chaque module ; les données COREB sont restaurées à chaque changement de mode).

Adaptations du mode AHNAC :

- Module 1 : masque FFP2 au patient, charlotte, pyjama à usage unique et vêtements en sac DASRI, téléphone dédié dans le box, masque chirurgical de l'IAO ; constantes différées jusqu'à la décision et non prises si le patient est suspect ; « couper la ventilation » n'est plus valorisé.
- Module 2 : pour Mme Diallo (FHV), la bonne réponse est « aucun prélèvement ni analyse sur site », tous les examens sur site deviennent des pièges ; frottis sans goutte épaisse ; chaîne d'alerte AHNAC : infectiologue référent (Dr Melliez, sinon SMIT du CHU de Lille), cadre de garde, SAMU, puis biologiste du site, EOH, administrateur de garde (qui saisit l'ARS).
- Module 3 : tâche « Biologie d'un suspect FHV » à la place du prélèvement UN2814 pour Mme Diallo ; transfert par le SAMU en brancard bulle, patient maintenu dans le box, matériel confiné jusqu'à 48 h ; biologiste du site en premier et interdiction du pneumatique pour Mpox et MERS ; étape « retrait de la charlotte » dans le déshabillage ; appels renommés (administrateur de garde et cellule de crise en moins de 45 min, point focal ARS).
- Mémos et attestation adaptés au mode.

Écarts assumés avec la doctrine COREB en mode AHNAC : masque FFP2 au patient (masque chirurgical selon COREB) et charlotte pour le MERS (non retenue par la fiche COREB du 09/12/2025).
