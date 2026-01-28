let GENERATION = 0;

function now() {
  return new Date().toISOString();
}

function normalize(s) {
  return (s || "").toLowerCase();
}

export function collectInputs() {
  return {
    domain: document.getElementById("domainSelect")?.value || "Developer",
    implicits: document.getElementById("implicitControls")?.value || "",
    tools: (document.getElementById("toolsPolicies")?.value || "")
      .split(/[\n,]+/)
      .map(x => x.trim())
      .filter(Boolean)
  };
}

const RULES = [
  { key: "clarity", label: "Clarity", terms: ["clear", "simple"] },
  { key: "structure", label: "Structure", terms: ["structure", "modular"] },
  { key: "determinism", label: "Determinism", terms: ["deterministic", "repeatable"] },
  { key: "scope", label: "Scope", terms: ["scope", "no backend"] },
  { key: "inspection", label: "Inspectability", terms: ["inspect", "transparent"] }
];

function weight(score) {
  if (score >= 3) return "HIGH";
  if (score >= 1) return "MEDIUM";
  return "LOW";
}

export function encodeImplicitsToSignals(text) {
  const t = normalize(text);
  return {
    signals: RULES.map(r => {
      let score = 0;
      r.terms.forEach(term => {
        if (t.includes(term)) score++;
      });
      return { key: r.key, label: r.label, weight: weight(score) };
    })
  };
}

export function buildDoctrineObject(inputs) {
  GENERATION++;
  const encoded = encodeImplicitsToSignals(inputs.implicits);

  return {
    meta: {
      generation: GENERATION,
      domain: inputs.domain,
      timestamp: now()
    },
    raw: inputs,
    compressed: encoded
  };
}

export function renderDoctrineText(d) {
  return [
    "DOCTRINE",
    "",
    `Domain: ${d.meta.domain}`,
    `Generation: ${d.meta.generation}`,
    `Timestamp: ${d.meta.timestamp}`,
    "",
    "Signals:",
    ...d.compressed.signals.map(s => `- [${s.weight}] ${s.label}`)
  ].join("\n");
}

export function getTopSignals(signals, n = 3) {
  const rank = { HIGH: 3, MEDIUM: 2, LOW: 1 };
  return [...signals].sort((a, b) => rank[b.weight] - rank[a.weight]).slice(0, n);
}