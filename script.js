import {
  collectInputs,
  buildDoctrineObject,
  renderDoctrineText,
  encodeImplicitsToSignals,
  getTopSignals
} from "./doctrine.js";

import {
  buildPSOM,
  renderPSOMText,
  renderPSOMPreview
} from "./psom.js";

(function () {
  /* -----------------------------
     SAFE DOM QUERY
  ------------------------------ */
  const $ = (id) => document.getElementById(id);

  /* -----------------------------
     TAB BUTTONS
  ------------------------------ */
  const tabBuilderBtn  = $("tabBuilderBtn");
  const tabPsomBtn     = $("tabPsomBtn");
  const tabDoctrineBtn = $("tabDoctrineBtn");
  const tabPurposeBtn  = $("tabPurposeBtn");

  /* -----------------------------
     PANELS
  ------------------------------ */
  const panelBuilder  = $("panel-builder");
  const panelPsom     = $("panel-psom");
  const panelDoctrine = $("panel-doctrine");
  const panelPurpose  = $("panel-purpose");

  /* -----------------------------
     DOCUMENT SURFACE
  ------------------------------ */
  const docTitle       = $("docTitle");
  const docSubtitle    = $("docSubtitle");
  const documentOutput = $("documentOutput");

  /* -----------------------------
     BUILDER
  ------------------------------ */
  const runBuilderBtn = $("runBuilderBtn");

  /* -----------------------------
     PSOM
  ------------------------------ */
  const psomTextOutput = $("psomTextOutput");
  const psomPreview   = $("psomPreview");
  const psomJsonBtn   = $("togglePsomJsonBtn");
  const psomJsonOut   = $("psomJsonOutput");

  /* -----------------------------
     DOCTRINE
  ------------------------------ */
  const blinkBtn              = $("blinkBtn");
  const doctrineStage2Box     = $("doctrineStage2Box");
  const weightedSignalsList   = $("weightedSignalsList");
  const doctrineLowList       = $("doctrineLowList");
  const doctrineReimplied     = $("doctrineReimplied");
  const doctrineToStage1Btn   = $("doctrineToStage1Btn");

  /* -----------------------------
     PURPOSE
  ------------------------------ */
  const purposeImplicitInput  = $("purposeImplicitInput");
  const purposePredictBtn     = $("purposePredictBtn");
  const purposePostBtn        = $("purposePostBtn");
  const purposeInitialSummary = $("purposeInitialSummary");
  const purposePostSummary    = $("purposePostSummary");

  /* -----------------------------
     STATE
  ------------------------------ */
  const state = {
    activeTab: "builder",
    doctrine: null,
    psom: null,
    purposeImplicit: ""
  };

  /* -----------------------------
     TAB SWITCHING
  ------------------------------ */
  function setTab(tab) {
    state.activeTab = tab;

    const map = {
      builder:  [panelBuilder,  "Builder Output", "Merged root → fruit execution surface"],
      psom:     [panelPsom,     "PSOM Document",  "Projected Symbol Object Model"],
      doctrine: [panelDoctrine, "Doctrine",       "Diagnostics — Doctrine"],
      purpose:  [panelPurpose,  "Purpose",        "Diagnostics — Purpose"]
    };

    Object.entries(map).forEach(([key, [panel]]) => {
      panel.classList.toggle("d-none", key !== tab);
    });

    docTitle.textContent    = map[tab][1];
    docSubtitle.textContent = map[tab][2];
  }

  /* -----------------------------
     BUILDER (ROOT → FRUIT)
  ------------------------------ */
  function runBuilder() {
    const inputs = collectInputs();

    const doctrine = buildDoctrineObject(inputs);
    const psom = buildPSOM({
      doctrine,
      rawImplicit: purposeImplicitInput?.value || ""
    });

    state.doctrine = doctrine;
    state.psom = psom;

    documentOutput.textContent = renderPSOMText(psom);
    psomTextOutput.textContent = renderPSOMText(psom);
    psomPreview.innerHTML = "";
    renderPSOMPreview(psomPreview, psom);

    setTab("psom");
  }

  /* -----------------------------
     DOCTRINE BLINK
  ------------------------------ */
  function blink() {
    const inputs = collectInputs();
    const doctrine = buildDoctrineObject(inputs);

    state.doctrine = doctrine;
    documentOutput.textContent = renderDoctrineText(doctrine);

    const signals = doctrine.compressed.signals || [];
    doctrineStage2Box.classList.remove("d-none");

    weightedSignalsList.innerHTML = "";
    getTopSignals(signals, 3).forEach(s => {
      const li = document.createElement("li");
      li.textContent = `[${s.weight}] ${s.label}`;
      weightedSignalsList.appendChild(li);
    });

    doctrineLowList.innerHTML = "";
    signals.filter(s => s.weight === "LOW").forEach(s => {
      const li = document.createElement("li");
      li.textContent = s.label;
      doctrineLowList.appendChild(li);
    });

    doctrineReimplied.textContent =
      signals.some(s => s.weight === "LOW")
        ? "Reinforce LOW areas in implicits."
        : "No LOW signals detected.";
  }

  /* -----------------------------
     PURPOSE
  ------------------------------ */
  function purposePredict() {
    const raw = purposeImplicitInput.value || "";
    state.purposeImplicit = raw;

    const signals = encodeImplicitsToSignals(raw).signals;
    const top = getTopSignals(signals, 3);

    purposeInitialSummary.textContent =
      top.length
        ? top.map(s => `- [${s.weight}] ${s.label}`).join("\n")
        : "No strong signals detected.";
  }

  function purposePost() {
    if (!state.doctrine) {
      purposePostSummary.textContent = "Run Doctrine first.";
      return;
    }

    const predicted = encodeImplicitsToSignals(state.purposeImplicit).signals;
    const actual = state.doctrine.compressed.signals;

    const changes = actual.map(a => {
      const p = predicted.find(x => x.key === a.key);
      if (!p || p.weight !== a.weight) {
        return `${a.label}: ${p?.weight || "NONE"} → ${a.weight}`;
      }
      return null;
    }).filter(Boolean);

    purposePostSummary.textContent =
      changes.length ? changes.join("\n") : "No shifts detected.";
  }

  /* -----------------------------
     PSOM JSON TOGGLE
  ------------------------------ */
  function togglePSOMJson() {
    if (!state.psom) return;
    psomJsonOut.classList.toggle("d-none");
    psomJsonOut.textContent = JSON.stringify(state.psom, null, 2);
  }

  /* -----------------------------
     EVENT WIRING (NULL SAFE)
  ------------------------------ */
  tabBuilderBtn?.addEventListener("click", () => setTab("builder"));
  tabPsomBtn?.addEventListener("click", () => setTab("psom"));
  tabDoctrineBtn?.addEventListener("click", () => setTab("doctrine"));
  tabPurposeBtn?.addEventListener("click", () => setTab("purpose"));

  runBuilderBtn?.addEventListener("click", runBuilder);
  blinkBtn?.addEventListener("click", blink);
  doctrineToStage1Btn?.addEventListener("click", () => doctrineStage2Box.classList.add("d-none"));

  purposePredictBtn?.addEventListener("click", purposePredict);
  purposePostBtn?.addEventListener("click", purposePost);

  psomJsonBtn?.addEventListener("click", togglePSOMJson);

  /* -----------------------------
     INIT
  ------------------------------ */
  setTab("builder");
})();