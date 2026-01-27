// doctrine-ui/script.js (REPLACE ENTIRE FILE)
import {
  collectInputs,
  buildDoctrineObject,
  renderDoctrineText,
  encodeImplicitsToSignals,
  getTopSignals
} from "./doctrine.js";

(function () {
  // Tabs
  const tabDoctrineBtn = document.getElementById("tabDoctrineBtn");
  const tabPurposeBtn = document.getElementById("tabPurposeBtn");
  const panelDoctrine = document.getElementById("panel-doctrine");
  const panelPurpose = document.getElementById("panel-purpose");

  // Shared document surface
  const docTitle = document.getElementById("docTitle");
  const docSubtitle = document.getElementById("docSubtitle");
  const documentOutput = document.getElementById("documentOutput");

  // Doctrine elements
  const blinkBtn = document.getElementById("blinkBtn");
  const doctrineToStage1Btn = document.getElementById("doctrineToStage1Btn");
  const weightedSignalsList = document.getElementById("weightedSignalsList");
  const doctrineLowList = document.getElementById("doctrineLowList");
  const doctrineReimplied = document.getElementById("doctrineReimplied");
  const doctrineStage2Box = document.getElementById("doctrineStage2Box");

  // Purpose elements
  const purposeImplicitInput = document.getElementById("purposeImplicitInput");
  const purposePredictBtn = document.getElementById("purposePredictBtn");
  const purposePostBtn = document.getElementById("purposePostBtn");
  const purposeInitialSummary = document.getElementById("purposeInitialSummary");
  const purposePostSummary = document.getElementById("purposePostSummary");

  // In-memory state (no reload loss because single page)
  const state = {
    activeTab: "doctrine",
    doctrine: {
      uiState: "pre-blink",
      doctrineObj: null,
      doctrineText: "",
      reimpliedText: ""
    },
    purpose: {
      implicit: "",
      initialSummary: "",
      postSummary: ""
    }
  };

  function setActiveTab(tab) {
    state.activeTab = tab;

    const doctrineActive = tab === "doctrine";
    panelDoctrine.classList.toggle("d-none", !doctrineActive);
    panelPurpose.classList.toggle("d-none", doctrineActive);

    tabDoctrineBtn.classList.toggle("btn-primary", doctrineActive);
    tabDoctrineBtn.classList.toggle("btn-outline-primary", !doctrineActive);
    tabPurposeBtn.classList.toggle("btn-primary", !doctrineActive);
    tabPurposeBtn.classList.toggle("btn-outline-primary", doctrineActive);

    if (doctrineActive) {
      docTitle.textContent = "Doctrine Document";
      docSubtitle.textContent = "Agent Identity & Invariant Scope";
      documentOutput.textContent =
        state.doctrine.doctrineText ||
        "(Press BLINK to generate a deterministic Doctrine.)";
    } else {
      docTitle.textContent = "Purpose Document";
      docSubtitle.textContent = "Prediction and Post-Doctrine Correlation";
      // For purpose we show the latest purpose-related surface
      const lines = [];
      lines.push("Purpose Artifact — Workspace Surface");
      lines.push("");
      lines.push("Raw Implicit (immutable):");
      lines.push(state.purpose.implicit?.trim() ? state.purpose.implicit.trim() : "(none)");
      lines.push("");
      lines.push("Initial Weight Summary:");
      lines.push(state.purpose.initialSummary?.trim() ? state.purpose.initialSummary.trim() : "(none)");
      lines.push("");
      lines.push("Post-Weight Summary:");
      lines.push(state.purpose.postSummary?.trim() ? state.purpose.postSummary.trim() : "(none)");
      documentOutput.textContent = lines.join("\n");
    }
  }

  function setDoctrineUIState(next) {
    state.doctrine.uiState = next;
    // Stage2 box visible only in post-blink
    const isPost = next === "post-blink";
    doctrineStage2Box.classList.toggle("d-none", !isPost);
  }

  function renderTopSignals(listEl, signals, n = 3) {
    listEl.innerHTML = "";
    const top = getTopSignals(signals || [], n);

    if (!top.length) {
      const li = document.createElement("li");
      li.className = "text-secondary small";
      li.textContent = "None yet";
      listEl.appendChild(li);
      return;
    }

    top.forEach((s) => {
      const li = document.createElement("li");
      li.className = "text-secondary small";
      li.textContent = `[${s.weight}] ${s.label}`;
      listEl.appendChild(li);
    });
  }

  function renderLowSignals(listEl, signals) {
    listEl.innerHTML = "";
    const lows = (signals || []).filter((s) => s.weight === "LOW");
    if (!lows.length) {
      const li = document.createElement("li");
      li.className = "text-secondary small";
      li.textContent = "None";
      listEl.appendChild(li);
      return;
    }
    lows.forEach((s) => {
      const li = document.createElement("li");
      li.className = "text-secondary small";
      li.textContent = `${s.label}`;
      listEl.appendChild(li);
    });
  }

  function buildReimpliedFromLows(signals) {
    const lows = (signals || []).filter((s) => s.weight === "LOW").map((s) => s.label);
    if (!lows.length) return "No LOW signals detected. No re-implication needed.";
    return [
      "Re-implication guidance (reinforce LOW areas):",
      "",
      "- Add one sentence to implicits explicitly reinforcing each LOW area.",
      "- Keep it concrete and short.",
      "",
      "LOW areas:",
      ...lows.map((x) => `- ${x}`)
    ].join("\n");
  }

  function blink() {
    const inputs = collectInputs();
    const doctrineObj = buildDoctrineObject(inputs);
    const doctrineText = renderDoctrineText(doctrineObj);

    state.doctrine.doctrineObj = doctrineObj;
    state.doctrine.doctrineText = doctrineText;

    // Post surfaces
    renderTopSignals(weightedSignalsList, doctrineObj?.compressed?.signals || [], 3);
    renderLowSignals(doctrineLowList, doctrineObj?.compressed?.signals || []);
    state.doctrine.reimpliedText = buildReimpliedFromLows(doctrineObj?.compressed?.signals || []);
    doctrineReimplied.textContent = state.doctrine.reimpliedText;

    setDoctrineUIState("post-blink");

    if (state.activeTab === "doctrine") {
      documentOutput.textContent = doctrineText;
    }
  }

  function purposePredict() {
    const raw = purposeImplicitInput.value || "";
    state.purpose.implicit = raw;

    const encoded = encodeImplicitsToSignals(raw);
    const signals = encoded?.signals || [];
    const top = getTopSignals(signals, 3);

    const lines = [];
    lines.push("Initial Weight Summary (Prediction)");
    lines.push("");
    if (!raw.trim()) {
      lines.push("No implicit input provided.");
    } else if (!top.length) {
      lines.push("No strong signals detected yet.");
    } else {
      lines.push("Likely emphasis domains / posture:");
      top.forEach((s) => lines.push(`- [${s.weight}] ${s.label}`));
    }
    lines.push("");
    lines.push("Note: This is a forecast surface only (no doctrine awareness).");

    state.purpose.initialSummary = lines.join("\n");
    purposeInitialSummary.textContent = state.purpose.initialSummary;

    if (state.activeTab === "purpose") setActiveTab("purpose");
  }

  function purposePost() {
    // Requires a doctrine blink
    const doctrineObj = state.doctrine.doctrineObj;
    if (!doctrineObj) {
      state.purpose.postSummary = "No doctrine artifact available yet. Run BLINK in Doctrine first.";
      purposePostSummary.textContent = state.purpose.postSummary;
      if (state.activeTab === "purpose") setActiveTab("purpose");
      return;
    }

    // Compare predicted vs actual (high-scope only)
    const predicted = encodeImplicitsToSignals(state.purpose.implicit || "")?.signals || [];
    const actual = doctrineObj?.compressed?.signals || [];

    const rank = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    const byKey = (arr) => Object.fromEntries(arr.map((s) => [s.key, s]));

    const pMap = byKey(predicted);
    const aMap = byKey(actual);

    const keys = Array.from(new Set([...Object.keys(pMap), ...Object.keys(aMap)])).sort();
    const changes = [];

    keys.forEach((k) => {
      const p = pMap[k];
      const a = aMap[k];
      const pw = p?.weight || "LOW";
      const aw = a?.weight || "LOW";
      const delta = rank[aw] - rank[pw];
      if (delta !== 0) {
        const direction = delta > 0 ? "UP" : "DOWN";
        changes.push(`${k}: ${pw} → ${aw} (${direction})`);
      }
    });

    const lines = [];
    lines.push("Post-Weight Summary (After Doctrine)");
    lines.push("");
    lines.push("What persisted / shifted (prediction vs doctrine):");
    if (!changes.length) {
      lines.push("- No weight shifts detected relative to prediction.");
    } else {
      changes.forEach((c) => lines.push(`- ${c}`));
    }
    lines.push("");
    lines.push("LOW-signal reinforcement from Doctrine:");
    lines.push(state.doctrine.reimpliedText || "(none)");

    state.purpose.postSummary = lines.join("\n");
    purposePostSummary.textContent = state.purpose.postSummary;

    if (state.activeTab === "purpose") setActiveTab("purpose");
  }

  // Wire events
  tabDoctrineBtn.addEventListener("click", () => setActiveTab("doctrine"));
  tabPurposeBtn.addEventListener("click", () => setActiveTab("purpose"));

  blinkBtn.addEventListener("click", () => {
    blink();
    setActiveTab("doctrine");
  });

  doctrineToStage1Btn.addEventListener("click", () => {
    setDoctrineUIState("pre-blink");
    // Do not erase doctrine text; only changes UI mode
  });

  purposePredictBtn.addEventListener("click", () => {
    purposePredict();
    setActiveTab("purpose");
  });

  purposePostBtn.addEventListener("click", () => {
    // Ensure purpose implicit snapshot is current
    state.purpose.implicit = purposeImplicitInput.value || state.purpose.implicit || "";
    purposePost();
    setActiveTab("purpose");
  });

  // Init
  setDoctrineUIState("pre-blink");
  setActiveTab("doctrine");
})();