/**
 * doctrine.js
 * Deterministic, client-side doctrine wiring (no AI, no backend).
 *
 * CHANGE SUMMARY:
 * - Added an explicit GENERATION signal
 * - Each BLINK now produces a distinct doctrine lifecycle instance
 * - No behavior change beyond intentional regeneration
 *
 * This preserves determinism while allowing controlled re-blinks.
 */

/* -----------------------------
   Generation Signal (NEW)
------------------------------ */

let GENERATION_COUNTER = 0;

/* -----------------------------
   Utilities
------------------------------ */

function nowISO() {
  return new Date().toISOString();
}

function normalizeText(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitList(raw) {
  return String(raw || "")
    .split(/[\n,]+/g)
    .map((x) => x.trim())
    .filter(Boolean);
}

function weightFromScore(score) {
  if (score >= 4) return "HIGH";
  if (score >= 2) return "MEDIUM";
  return "LOW";
}

/* -----------------------------
   Input Collection
------------------------------ */

export function collectInputs() {
  const domainEl = document.getElementById("domainSelect");
  const implicitsEl = document.getElementById("implicitControls");
  const toolsEl = document.getElementById("toolsPolicies");

  const domain = domainEl?.value?.trim() || "Developer";
  const implicits = implicitsEl?.value || "";
  const toolsRaw = toolsEl?.value || "";

  return {
    domain,
    implicits,
    tools: splitList(toolsRaw),
    policies: [],
  };
}

/* -----------------------------
   Deterministic Encoder
------------------------------ */

const SIGNAL_RULES = [
  { key: "clarity", label: "Clarity / Plain language", terms: ["clear", "simple", "concise"] },
  { key: "structure", label: "Structure / Separation", terms: ["structure", "modular", "layout"] },
  { key: "determinism", label: "Deterministic behavior", terms: ["deterministic", "repeatable"] },
  { key: "scope", label: "Scope discipline", terms: ["scope", "no backend", "no api"] },
  { key: "inspection", label: "Inspectable outputs", terms: ["inspect", "transparent"] },
  { key: "operator", label: "Operator-first posture", terms: ["operator", "human"] },
];

function countTermHits(text, term) {
  let count = 0;
  let idx = 0;
  while ((idx = text.indexOf(term, idx)) !== -1) {
    count++;
    idx += term.length;
  }
  return count;
}

export function encodeImplicitsToSignals(text) {
  const norm = normalizeText(text);

  const signals = SIGNAL_RULES.map((rule) => {
    let score = 0;
    for (const term of rule.terms) {
      score += countTermHits(norm, term);
    }
    return {
      key: rule.key,
      label: rule.label,
      weight: weightFromScore(score),
    };
  });

  return { signals };
}

/* -----------------------------
   Doctrine Assembly (UPDATED)
------------------------------ */

export function buildDoctrineObject(inputs) {
  GENERATION_COUNTER += 1;

  const encoded = encodeImplicitsToSignals(inputs.implicits);

  return {
    meta: {
      title: "Filters & Frames — Developer Doctrine",
      domain: inputs.domain,
      timestamp: nowISO(),
      version: "v1",
      generation: GENERATION_COUNTER, // 🔑 INTENT SIGNAL
    },
    raw: {
      implicits: inputs.implicits,
      tools: inputs.tools,
      policies: inputs.policies,
    },
    compressed: encoded,
  };
}

/* -----------------------------
   Render Doctrine Text
------------------------------ */

export function renderDoctrineText(doctrine) {
  const { meta, raw, compressed } = doctrine;

  return [
    meta.title,
    "",
    `Domain: ${meta.domain}`,
    `Generation: ${meta.generation}`,
    `Timestamp: ${meta.timestamp}`,
    "",
    "1) Scope & Invariants",
    "- Domain-locked behavior",
    "- No off-scope execution",
    "- Deterministic output only",
    "",
    "2) Compressed Intent Signals",
    ...compressed.signals.map(
      (s) => `- [${s.weight}] ${s.label} (${s.key})`
    ),
    "",
    "3) Implicit Controls (Raw)",
    raw.implicits || "(none)",
    "",
    "4) Tools",
    raw.tools.length ? raw.tools.map((t) => `- ${t}`).join("\n") : "- None",
    "",
  ].join("\n");
}

/* -----------------------------
   Helpers
------------------------------ */

export function getTopSignals(signals, n = 3) {
  const rank = { HIGH: 3, MEDIUM: 2, LOW: 1 };
  return [...signals]
    .sort((a, b) => rank[b.weight] - rank[a.weight])
    .slice(0, n);
}
