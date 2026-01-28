export function buildPSOM({ doctrine, rawImplicit }) {
  return {
    meta: {
      type: "PSOM",
      timestamp: new Date().toISOString()
    },
    input: {
      rawImplicit
    },
    doctrine: doctrine.meta,
    signals: doctrine.compressed.signals,
    evaluation: doctrine.compressed.signals.map(s => ({
      area: s.label,
      emphasis: s.weight
    }))
  };
}

export function renderPSOMText(psom) {
  return [
    "PSOM — Projected Symbol Object Model",
    "",
    `Timestamp: ${psom.meta.timestamp}`,
    "",
    "Evaluation:",
    ...psom.evaluation.map(e => `- ${e.area}: ${e.emphasis}`)
  ].join("\n");
}

export function renderPSOMPreview(container, psom) {
  psom.evaluation.forEach(e => {
    const div = document.createElement("div");
    div.className = "border rounded p-2";
    div.innerHTML = `<strong>${e.area}</strong><br/>Emphasis: ${e.emphasis}`;
    container.appendChild(div);
  });
}