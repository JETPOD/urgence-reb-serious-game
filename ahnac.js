/* ====================================================================
   URGENCE REB · Mode « procédure locale AHNAC »
   Référence : Groupe AHNAC, « Infection à risque épidémique et biologique
   (REB). Conduite à tenir face à un cas suspect, patient arrivé
   inopinément aux urgences », version 01, mai 2026.
   Rédacteur Dr H. Melliez · vérificateur Dr J.-E. Podik · approbateur
   Dr K. Humbert.

   Principe : les données COREB des trois modules sont mémorisées au
   chargement. applyRebMode() les restaure, puis applique les
   adaptations AHNAC si ce mode est actif. Appelée au démarrage de
   chaque module.
   ==================================================================== */
(function () {
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const ORIG = {
    m1: clone(PATIENTS_BANK),
    m2: clone(M2_PATIENTS),
    m2c: clone(M2_CONTACTS),
    m3: clone(M3_PATIENTS),
    m3c: clone(M3_CALLS),
  };
  const restore = (arr, snap) => arr.splice(0, arr.length, ...clone(snap));

  const AHNAC_REF = "procédure AHNAC REB v01, mai 2026";

  // ------------------------------------------------------------------
  // Module 1 · Le Repérage
  // ------------------------------------------------------------------
  const M1_AHNAC_MUST = ["patient-ffp2", "charlotte", "pyjama", "telephone", "iao-mask"];

  function patchM1() {
    PATIENTS_BANK.forEach((p) => {
      if (!p.isREB || !p.expected) return;
      const must = p.expected.must.filter((t) => t !== "patient-mask");
      M1_AHNAC_MUST.forEach((t) => { if (!must.includes(t)) must.push(t); });
      p.expected.must = must;
      p.expected.bonus = (p.expected.bonus || []).filter((t) => t !== "stop-clim");
      p.resolution += " Procédure AHNAC : l'IAO, déjà masquée, cesse l'interrogatoire, ne touche plus le patient, lui fait mettre un masque FFP2, ne prend pas les constantes et appelle le médecin des urgences. Pyjama à usage unique, vêtements en sac DASRI, téléphone dédié laissé dans le box, cadre de garde informé.";
    });
  }

  // ------------------------------------------------------------------
  // Module 2 · La Triade
  // ------------------------------------------------------------------
  const M2_AHNAC_CONTACTS = [
    { id: "infectio", label: "Infectiologue référent AHNAC", group: "1er cercle", role: "Dr Melliez (03 21 44 96 12) en journée et en semaine, sinon SMIT du CHU de Lille (03 20 44 57 43). L'ESR saisit le CNR.", rank: 0 },
    { id: "cadre", label: "Cadre de garde", group: "1er cercle", role: "Prévient le responsable des urgences, l'EOH, la pharmacie, la médecine du travail et l'administrateur de garde.", rank: 1 },
    { id: "samu", label: "SAMU", group: "1er cercle", role: "Appelé par l'urgentiste pour organiser le transfert en brancard bulle vers l'ESR.", rank: 2 },
    { id: "biolo", label: "Biologiste du site", group: "2e cercle", role: "Hors FHV et si transfert impossible : circuit avec le microbiologiste de Valenciennes.", rank: 3 },
    { id: "eoh", label: "Équipe d'hygiène (EOH)", group: "2e cercle", role: "Sécurisation de l'environnement, recensement des soignants exposés.", rank: 3 },
    { id: "direction", label: "Directeur ou administrateur de garde", group: "2e cercle", role: "Convoque la cellule de crise (moins de 45 min) et communique avec le point focal ARS.", rank: 3 },
    { id: "presse", label: "Service communication / presse", group: "À ne pas appeler", role: "Communication externe pilotée par la cellule de crise.", rank: 9, distract: true },
    { id: "famille", label: "Famille du patient", group: "À ne pas appeler", role: "Information secondaire, après stabilisation.", rank: 9, distract: true },
  ];

  const M2_TRIADE_AHNAC = {
    first: ["infectio", "cadre", "samu"],
    second: ["biolo", "eoh", "direction"],
    labels: { infectio: "Infectiologue référent AHNAC", cadre: "Cadre de garde", samu: "SAMU (transfert)" },
    title: "Chaîne d'alerte AHNAC",
    okToast: "Chaîne d'alerte conforme à la procédure AHNAC.",
  };

  const M2_DIALLO_EXAMENS = [
    { id: "aucun-prel-site", label: "Aucun prélèvement ni analyse sur site : bilan réalisé par l'ESR après transfert", kind: "utile", explain: "Procédure AHNAC p. 4 et fiche COREB Ebola du 13/10/2026 : pas d'examen biologique ni radiologique hors ESR." },
    { id: "hemoc-isolement", label: "Hémocultures aérobie + anaérobie sous EPI", kind: "piege", explain: "FHV suspecte : aucun prélèvement sur site, les hémocultures sont faites à l'ESR." },
    { id: "frottis-tdr", label: "Frottis sanguin et TDR paludisme sur site", kind: "piege", explain: "FHV suspecte : le paludisme est recherché à l'ESR. Hors FHV, frottis sans goutte épaisse." },
    { id: "nfs-iono-tp", label: "NFS, ionogramme, créatinine, BH, TP/TCA, lactates", kind: "piege", explain: "Aucun tube ne quitte le box pour une FHV suspecte." },
    { id: "rt-pcr-ebola", label: "RT-PCR Ebola prélevée aux urgences", kind: "piege", explain: "Le prélèvement virologique est réalisé à l'ESR puis envoyé au CNR des FHV." },
    { id: "scanner-tap-systematique", label: "Scanner TAP en imagerie ouverte (systématique)", kind: "piege", explain: "Aucune radiographie hors du box." },
    { id: "edn-urgentes", label: "Endoscopie digestive haute en urgence", kind: "inutile", explain: "Hors filière, expose des soignants supplémentaires." },
  ];

  const M2_NOTE_BIO = "<p><strong>Procédure AHNAC.</strong> Hors FHV et si le transfert est impossible, contacter d'abord le biologiste du site, qui organise le circuit avec le microbiologiste de Valenciennes. Jamais de pneumatique, triple emballage UN3373 ou UN2814, transporteur agréé. Aucune radiographie hors du box.</p>";

  function patchM2() {
    M2_PATIENTS.forEach((p) => {
      if (p.id === "diallo") {
        p.examens = clone(M2_DIALLO_EXAMENS);
        p.examensExpected = ["aucun-prel-site"];
        p.pedaBody += "<p><strong>Procédure AHNAC.</strong> Pour une FHV suspecte, aucun prélèvement ni aucune analyse ne sont réalisés sur site : tout est fait par l'ESR après transfert. Le traitement d'épreuve (antibiotique et antipaludique) reste possible. Dynamap et thermomètre auriculaire dédiés restent dans le box, les constantes sont transmises par téléphone.</p>";
      } else {
        p.pedaBody += M2_NOTE_BIO;
      }
      p.examens.forEach((ex) => {
        if (/goutte épaisse/i.test(ex.label)) ex.label = "Frottis sanguin paludisme, sans goutte épaisse";
      });
    });
    M2_CONTACTS.splice(0, M2_CONTACTS.length, ...clone(M2_AHNAC_CONTACTS));
  }

  // ------------------------------------------------------------------
  // Module 3 · La Filière
  // ------------------------------------------------------------------
  const CHARLOTTE_STEP = "Retrait de la charlotte, de l'arrière vers l'avant.";

  const M3_DIALLO_BIO = {
    type: "checklist",
    title: "Biologie d'un suspect FHV (procédure AHNAC)",
    instruction: "Cochez les actions conformes à la procédure AHNAC pour une FHV suspecte. Les pièges pénalisent.",
    axis: "secu",
    items: [
      { id: "no-prel", label: "Ne réaliser aucun prélèvement ni analyse sur site.", kind: "mandatory" },
      { id: "esr-bilan", label: "Prévoir la réalisation de tout le bilan par l'ESR après transfert.", kind: "mandatory" },
      { id: "materiel-box", label: "Laisser le matériel dédié (Dynamap, thermomètre auriculaire) dans le box, constantes transmises par téléphone.", kind: "mandatory" },
      { id: "info-biolo", label: "Informer le biologiste du site de la situation.", kind: "recommended" },
      { id: "hemoc", label: "Prélever hémocultures et frottis avant le départ pour gagner du temps.", kind: "trap" },
      { id: "pneumatique", label: "Envoyer un tube au laboratoire par le pneumatique.", kind: "trap" },
      { id: "goutte", label: "Réaliser une goutte épaisse au laboratoire du site.", kind: "trap" },
      { id: "radio", label: "Faire une radiographie thoracique en salle de radiologie.", kind: "trap" },
    ],
    peda: "Procédure AHNAC p. 4 : pour une FHV suspecte, aucun prélèvement ni aucune analyse sur site, tout est réalisé par l'ESR après transfert. La fiche COREB Ebola du 13/10/2026 ajoute : pas de VVP sans nécessité thérapeutique urgente.",
  };

  const M3_DIALLO_TRANS = [
    { id: "box", label: "Garder la patiente dans le box jusqu'à l'arrivée du SAMU.", kind: "mandatory" },
    { id: "samu-bulle", label: "L'urgentiste appelle le SAMU pour organiser le transfert en brancard bulle.", kind: "mandatory" },
    { id: "info-patient", label: "Informer la patiente des motifs et des modalités de son transfert.", kind: "mandatory" },
    { id: "confinement", label: "Confiner le matériel dans le box jusqu'à confirmation ou infirmation (jusqu'à 48 h).", kind: "mandatory" },
    { id: "delais-chu", label: "Se renseigner sur les délais d'accueil en maladies infectieuses au CHU de Lille.", kind: "recommended" },
    { id: "zones", label: "Tracer au sol les zones propre et sale autour du box.", kind: "recommended" },
    { id: "autre-service", label: "Transférer la patiente dans un autre service en attendant le SAMU.", kind: "trap" },
    { id: "destruction", label: "Détruire immédiatement tout le matériel du box, sans attendre le diagnostic.", kind: "trap" },
    { id: "no-direction", label: "Ne pas prévenir l'administrateur de garde pour ne pas perdre de temps.", kind: "trap" },
  ];

  function patchM3() {
    M3_PATIENTS.forEach((p) => {
      const t = p.tasks;
      // Déshabillage : la procédure AHNAC prévoit une charlotte pour tout cas suspect.
      if (t.desha && Array.isArray(t.desha.expected)) {
        const idx = t.desha.expected.findIndex((s) => /^Retrait lunettes/.test(s));
        if (idx >= 0 && !t.desha.expected.includes(CHARLOTTE_STEP)) t.desha.expected.splice(idx + 1, 0, CHARLOTTE_STEP);
        t.desha.instruction = `Placez les ${t.desha.expected.length} gestes de retrait EPI dans l'ordre (tenue AHNAC avec charlotte).`;
        t.desha.peda += " Procédure AHNAC : charlotte pour tout cas suspect, habillage et déshabillage affichés, avec miroir et supervision du binôme.";
      }
      // Transport : transfert organisé par le SAMU, masque FFP2 au patient.
      if (t.trans) {
        t.trans.items.forEach((it) => {
          if (it.id === "brancard") it.label = "Faire organiser le transfert par le SAMU-Centre 15, en lien avec l'établissement référent.";
          if (it.id === "masque-patient") it.label = "Faire porter un masque FFP2 au patient (procédure AHNAC).";
          if (it.id === "services" || it.id === "asc-bloque") it.kind = "recommended";
        });
      }
      // Prélèvement hors FHV : biologiste du site d'abord, jamais de pneumatique.
      if (p.id !== "diallo" && t.preleve && Array.isArray(t.preleve.expected)) {
        t.preleve.expected[0] = p.id === "yilmaz"
          ? "Classement cas possible validé avec l'infectiologue référent, puis appel du biologiste du site, qui organise le circuit avec le microbiologiste de Valenciennes."
          : "Contacter d'abord le biologiste du site, qui organise le circuit avec le microbiologiste de Valenciennes.";
        t.preleve.expected[6] = "Transport par transporteur agréé, jamais par pneumatique.";
        t.preleve.peda += " Procédure AHNAC : biologiste du site contacté en premier, jamais de pneumatique, triple emballage UN3373 ou UN2814, transporteur agréé.";
      }
      if (p.id === "diallo") {
        t.preleve = clone(M3_DIALLO_BIO);
        t.trans.title = "Organiser le transfert (étape 9)";
        t.trans.instruction = "Cochez les actions prévues par la procédure AHNAC. Les pièges pénalisent.";
        t.trans.items = clone(M3_DIALLO_TRANS);
        t.trans.peda = "Procédure AHNAC p. 5 et 6 : la patiente reste dans le box, le transfert vers l'ESR est organisé par le SAMU (brancard bulle). Le matériel reste confiné dans le box jusqu'au diagnostic et peut être détruit si une FHV est confirmée, y compris respirateurs et chariot d'urgence.";
      }
    });

    M3_CALLS.forEach((c) => {
      if (c.id === "samu") c.object = "Organiser le transfert en brancard bulle vers l'ESR.";
      if (c.id === "biolo") { c.who = "Biologiste du site"; c.object = "Circuit des prélèvements hors FHV avec Valenciennes."; }
      if (c.id === "direction") { c.who = "Administrateur de garde"; c.object = "Convocation de la cellule de crise (moins de 45 min)."; c.crit = "critical"; c.correct = "answer"; }
      if (c.id === "infectio") { c.who = "Infectiologue référent AHNAC"; c.object = "Réévaluation clinique et confirmation du classement."; }
      if (c.id === "ars") { c.who = "ARS · point focal régional"; c.object = "Signalement relayé par la direction (03 62 72 77 77)."; }
    });
  }

  // ------------------------------------------------------------------
  // Mémos AHNAC
  // ------------------------------------------------------------------
  window.REB_CHEAT_AHNAC = {
    1: {
      title: "Mémo AHNAC · Repérer & Protéger",
      html: `
  <h5>À l'accueil (IAO)</h5>
  <ul>
    <li>Masque chirurgical porté par l'IAO, quel que soit le motif</li>
    <li>3 questions systématiques : fièvre &gt; 38,5 °C au domicile ? voyage à l'étranger (notamment Afrique ou Amérique du Sud) ? retour en France depuis moins de 6 semaines ?</li>
    <li>Si OUI aux 3 : ne plus toucher le patient, arrêter l'interrogatoire, masque FFP2 au patient, pas de constantes dans un premier temps, appel du médecin des urgences</li>
  </ul>
  <h5>Habillage cas suspect</h5>
  <ul>
    <li>FFP2 ajusté, surblouse étanche et grand tablier plastique, charlotte, une paire de gants non stériles, lunettes largement couvrantes</li>
    <li>FHV excrétante : FFP2 résistant aux projections, pyjama à usage unique, tenue 3B/4B, double paire de gants</li>
  </ul>
  <h5>Isolement</h5>
  <ul>
    <li>Box individuel séparé des flux, porte fermée</li>
    <li>Téléphone dédié laissé dans le box, le patient garde son portable</li>
    <li>SHA, pyjama à usage unique, vêtements en sac DASRI</li>
    <li>Cadre de garde informé, procédure consultée</li>
  </ul>
  <p class="cheat-note">Source : ${AHNAC_REF}, p. 1 à 3. Doctrine COREB : masque chirurgical au patient.</p>`,
    },
    2: {
      title: "Mémo AHNAC · Évaluer · Alerter · Classer",
      html: `
  <h5>Binôme urgentiste + IDE</h5>
  <ul>
    <li>Interrogatoire (annexe 2), patient excrétant ? personnes exposées ?</li>
    <li>L'IDE reste dans le box, le médecin sort pour appeler</li>
  </ul>
  <h5>Chaîne d'alerte AHNAC</h5>
  <ol>
    <li>Infectiologue référent : Dr Melliez 03 21 44 96 12 (journée, semaine), sinon SMIT CHU de Lille 03 20 44 57 43</li>
    <li>Cadre de garde : responsable des urgences, EOH, pharmacie, médecine du travail, administrateur de garde</li>
    <li>SAMU : transfert en brancard bulle</li>
  </ol>
  <p>Puis : biologiste du site, EOH, direction (cellule de crise, point focal ARS 03 62 72 77 77).</p>
  <h5>Bilans</h5>
  <ul>
    <li>FHV suspecte : aucun prélèvement ni analyse sur site</li>
    <li>Autres REB, transfert impossible : biologiste du site puis microbiologiste de Valenciennes</li>
    <li>Frottis sans goutte épaisse · pas de pneumatique · pas de radio hors du box</li>
  </ul>
  <p class="cheat-note">Source : ${AHNAC_REF}, p. 3 à 5 et annexe 4.</p>`,
    },
    3: {
      title: "Mémo AHNAC · Biologie · Déshabiller · Transférer · Tracer",
      html: `
  <h5>Biologie</h5>
  <ul>
    <li>FHV : aucun prélèvement sur site, tout est fait par l'ESR</li>
    <li>Autres REB : biologiste du site d'abord, triple emballage UN3373 ou UN2814, transporteur agréé, jamais de pneumatique</li>
  </ul>
  <h5>Déshabillage</h5>
  <ul>
    <li>Affiché, avec miroir et supervision du binôme</li>
    <li>Ordre : SHA sur gants, tablier et surblouse, gants, SHA, lunettes, charlotte, FFP2 en dernier hors zone, SHA</li>
  </ul>
  <h5>Transfert</h5>
  <ul>
    <li>Le patient reste dans le box jusqu'au SAMU (brancard bulle)</li>
    <li>Matériel confiné dans le box jusqu'au diagnostic (jusqu'à 48 h)</li>
    <li>Zones propre et sale tracées au sol</li>
  </ul>
  <h5>Cellule de crise</h5>
  <ul>
    <li>Convoquée par le directeur ou l'administrateur de garde, en moins de 45 min</li>
    <li>Lien avec le point focal ARS et le SAMU-Centre 15, communication externe</li>
  </ul>
  <p class="cheat-note">Source : ${AHNAC_REF}, p. 4 à 6.</p>`,
    },
  };

  // ------------------------------------------------------------------
  // Application
  // ------------------------------------------------------------------
  window.M2_TRIADE_AHNAC = M2_TRIADE_AHNAC;

  window.applyRebMode = function applyRebMode() {
    restore(PATIENTS_BANK, ORIG.m1);
    restore(M2_PATIENTS, ORIG.m2);
    restore(M2_CONTACTS, ORIG.m2c);
    restore(M3_PATIENTS, ORIG.m3);
    restore(M3_CALLS, ORIG.m3c);
    if (window.isAhnac && window.isAhnac()) {
      patchM1();
      patchM2();
      patchM3();
    }
  };

  window.applyRebMode();
})();
