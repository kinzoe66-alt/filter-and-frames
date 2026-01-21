/* COPY BUTTON */
/* script.js */

/**
 * Filters & Frames — Agent Builder
 * UI-only event skeleton:
 * - BLINK button logs "BLINK_TRIGGERED"
 * - Toggles root data-state: pre-blink <-> post-blink
 * - Swaps visible panel stack on right column
 */

(function () {
  const root = document.getElementById("app");
  const badge = document.getElementById("stateBadge");

  const pre = document.getElementById("preBlinkPanels");
  const post = document.getElementById("postBlinkPanels");

  const blinkBtn = document.getElementById("blinkBtn");
  const backBtn = document.getElementById("backBtn");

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

  // Initial state
  setState(root.getAttribute("data-state") || "pre-blink");

  // BLINK event
  blinkBtn?.addEventListener("click", () => {
    console.log("BLINK_TRIGGERED");
    setState("post-blink");
  });

  // Back event (UI-only)
  backBtn?.addEventListener("click", () => {
    setState("pre-blink");
  });
})();
