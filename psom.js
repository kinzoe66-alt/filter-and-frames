// doctrine-ui/psom.js
import { encodeImplicitsToSignals, getTopSignals } from "./doctrine.js";

export function buildPSOM({ doctrineObj, purposeImplicit }) {
  if (!doctrineObj) {
    return {
      gate: { status: "HOLD", reason: "No doctrine artifact available yet." },
      meta: { type: "PSOM", version: "v1", timestamp: new Date().toISOString() },
      intent: { invariant: "(none)" },
      emphasis: [],
      sequence: [],
      ledger: {}
    };
  }

  const signals = doctrineObj?.compressed?.signals || [];
  const lows = signals.filter((s) => s.weight === "LOW");
  const tops = getTopSignals(signals, 3);

  const gate =
    lows.length > 0
      ? { status: "HOLD", reason: "LOW signals detected. Reinforcement recommended." }
      : { status: "READY", reason: "No LOW signals. Proceed to expression." };

  // Minimal “intent invariant” extraction: keep it human-provided.
  const invariant = (purposeImplicit || "").trim() || "(no purpose implicit provided)";

  // A minimal section model for DOM preview (structure-first; copy later)
  const sequence = [
    {
      id: "entry",
      role: "Orientation",
      goal: "Reduce confusion immediately; establish where the user is.",
      emphasis: tops.map((t) => t.key)
    },
    {
      id: "context",
      role: "Context boundary",
      goal: "Explain what this is and what it is not (no pressure).",
      emphasis: ["clarity", "scope"]
    },
    {
      id: "value",
      role: "Value surface",
      goal: "Show the core capability in a concrete way.",
      emphasis: tops.map((t) => t.key)
    },
    {
      id: "reinforce",
      role: "Reinforcement (LOW areas)",
      goal: lows.length ? "Reinforce fragile areas before action." : "No reinforcement needed.",
      emphasis: lows.map((l) => l.key)
    },
    {
      id: "resolve",
      role: "Resolution",
      goal: "Offer a clean next step (no coercion).",
      emphasis: ["operator"]
    }
  ];

  const psom = {
    meta: {
      type: "PSOM",
      version: "v1",
      timestamp: new Date().toISOString(),
      domain: doctrineObj?.meta?.domain || "Unknown",
      doctrine_generation: doctrineObj?.meta?.generation || null
    },
    gate,
    intent: {
      invariant,
      note: "Intent must remain intact across sequencing. UI styling is secondary."
    },
    doctrine_emphasis: {
      top_signals: tops,
      low_signals: lows
    },
    sequence,
    ledger: {
      // Keep a stable reference snapshot for audit
      doctrine_meta: doctrineObj?.meta || {},
      doctrine_signals: signals
    }
  };

  return psom;
}

export function renderPSOMText(psom) {
  if (!psom) return "(no PSOM)";

  const lines = [];
  lines.push("PSOM — Projected Symbol Object Model");
  lines.push("");
  lines.push(`Status: ${psom.gate?.status || "HOLD"} — ${psom.gate?.reason || ""}`);
  lines.push(`Domain: ${psom.meta?.domain || "(none)"}`);
  lines.push(`Timestamp: ${psom.meta?.timestamp || "(none)"}`);
  lines.push("");
  lines.push("Intent (Invariant):");
  lines.push(psom.intent?.invariant || "(none)");
  lines.push("");
  lines.push("Sequence (preview):");
  (psom.sequence || []).forEach((s, idx) => {
    lines.push(`${idx + 1}. ${s.role} — ${s.goal}`);
  });
  lines.push("");
  lines.push("Doctrine emphasis:");
  lines.push(
    (psom.doctrine_emphasis?.top_signals || [])
      .map((x) => `- TOP: [${x.weight}] ${x.label}`)
      .join("\n") || "- (none)"
  );
  lines.push(
    (psom.doctrine_emphasis?.low_signals || [])
      .map((x) => `- LOW: ${x.label}`)
      .join("\n") || "- (no LOWs)"
  );

  return lines.join("\n");
}

export function renderPSOMPreview(psom, mountEl) {
  if (!mountEl) return;
  mountEl.innerHTML = "";

  const seq = psom?.sequence || [];
  seq.forEach((s) => {
    const section = document.createElement("section");
    section.className = "card shadow-sm mb-3";
    section.innerHTML = `
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <h3 class="h6 mb-1">${s.role}</h3>
            <div class="text-secondary small">${s.goal}</div>
          </div>
          <span class="badge text-bg-light border text-secondary">${s.id}</span>
        </div>
      </div>
    `;
    mountEl.appendChild(section);
  });
}