/* COPY BUTTON */
/* script.js (UPDATED: minimal wiring to generate + render doctrine on BLINK) */

import { collectInputs, buildDoctrineObject, renderDoctrineText, getTopSignals } from "./doctrine.js";

/**
 * Filters & Frames — Agent Builder
 * UI-only event skeleton:
 * - BLINK button logs "BLINK_TRIGGERED"
 * - Toggles root data-state: pre-blink <-> post-blink
 * - Swaps visible panel stack on right column
 * - NEW: builds doctrine object deterministically and renders into left pane
 */

(function () {
  const root = document.getElementById("app");
  const badge = document.getElementById("stateBadge");

  const pre = document.getElementById("preBlinkPanels");
  const post = document.getElementById("postBlinkPanels");

  const blinkBtn = document.getElementById("blinkBtn");
  const backBtn = document.getElementById("backBtn");

  // Render targets
  const doctrineOutput = document.getElementById("doctrineOutput");

  // Post-blink minimal population targets
  const weightedSignalsList = document.getElementById("weightedSignalsList");
  const frictionList = document.getElementById("frictionList");
  const summaryText = document.getElementById("summaryText");

  function setState(next) {
    root.setAttribute("data-state", next);
    document.documentElement.setAttribute("data-state", next);

    const isPost = next === "post-blink";
    pre.classList.toggle("d-none", isPost);
    post.classList.toggle("d-none", !isPost);

    badge.textContent = isPost ? "POST-BLINK" : "PRE-BLINK";
    badge.classList.toggle("text-bg-secondary", !isPost);
    badge.classList.toggle("text-bg-primary", isPost);
  }

  function populatePostBlinkPanels(doctrineObj) {
    // Weighted Signals: top 3 by weight
    if (weightedSignalsList) {
      weightedSignalsList.innerHTML = "";
      const top = getTopSignals(doctrineObj?.compressed?.signals || [], 3);

      if (!top.length) {
        const li = document.createElement("li");
        li.textContent = "None yet";
        li.className = "text-secondary small";
        weightedSignalsList.appendChild(li);
      } else {
        for (const s of top) {
          const li = document.createElement("li");
          li.className = "text-secondary small";
          li.textContent = `[${s.weight}] ${s.label}`;
          weightedSignalsList.appendChild(li);
        }
      }
    }

    // Friction Points placeholder
    if (frictionList) {
      frictionList.innerHTML = "";
      const li = document.createElement("li");
      li.className = "text-secondary small";
      li.textContent = "None yet";
      frictionList.appendChild(li);
    }

    // Summary placeholder
    if (summaryText) {
      summaryText.textContent =
        "This section summarizes what was observed and what can be reweighted. (UI-only placeholder)";
    }
  }

  function generateAndRenderDoctrine() {
    const inputs = collectInputs();
    const doctrineObj = buildDoctrineObject(inputs);
    const doctrineText = renderDoctrineText(doctrineObj);

    if (doctrineOutput) {
      doctrineOutput.textContent = doctrineText;
    }

    console.log("DOCTRINE_GENERATED");
    console.log(doctrineObj);

    populatePostBlinkPanels(doctrineObj);
  }

  // Initial state
  setState(root.getAttribute("data-state") || "pre-blink");

  // BLINK event
  blinkBtn?.addEventListener("click", () => {
    console.log("BLINK_TRIGGERED");
    generateAndRenderDoctrine();
    setState("post-blink");
  });

  // Back event (UI-only)
  backBtn?.addEventListener("click", () => {
    setState("pre-blink");
  });
})();
