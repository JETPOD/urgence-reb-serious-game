/* ====================================================================
   URGENCE REB · Mode de référence
   « coreb » : doctrine nationale COREB (par défaut)
   « ahnac » : procédure locale du Groupe AHNAC (version 01, mai 2026)
   Le choix est mémorisé dans le navigateur.
   ==================================================================== */
(function () {
  const KEY = "urgence-reb-mode";
  const VALID = ["coreb", "ahnac"];

  function readStored() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("mode");
      if (VALID.includes(fromUrl)) return fromUrl;
      const v = window.localStorage.getItem(KEY);
      return VALID.includes(v) ? v : "coreb";
    } catch (e) {
      return "coreb";
    }
  }

  let current = readStored();

  function applyBodyClass() {
    if (!document.body) return;
    document.body.classList.toggle("mode-ahnac", current === "ahnac");
    document.body.classList.toggle("mode-coreb", current !== "ahnac");
    const sub = document.getElementById("brand-subtitle");
    if (sub) {
      sub.textContent = current === "ahnac"
        ? "Serious game · procédure locale AHNAC"
        : "Serious game · doctrine COREB";
    }
    document.querySelectorAll("[data-reb-mode]").forEach((btn) => {
      const on = btn.dataset.rebMode === current;
      btn.classList.toggle("mode-option-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  window.getRebMode = () => current;
  window.isAhnac = () => current === "ahnac";
  window.setRebMode = (mode) => {
    if (!VALID.includes(mode)) return;
    current = mode;
    try { window.localStorage.setItem(KEY, mode); } catch (e) { /* stockage indisponible */ }
    applyBodyClass();
    if (typeof window.applyRebMode === "function") window.applyRebMode();
  };

  document.addEventListener("DOMContentLoaded", () => {
    applyBodyClass();
    document.querySelectorAll("[data-reb-mode]").forEach((btn) => {
      btn.addEventListener("click", () => window.setRebMode(btn.dataset.rebMode));
    });
  });
})();
