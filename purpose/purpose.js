let PURPOSE_GENERATION = 0;

function nowISO() {
  return new Date().toISOString();
}

function collectPurposeInputs() {
  return {
    outcome: document.getElementById("outcomeInput")?.value || "",
    asset: document.getElementById("assetInput")?.value || "",
    constraints: document.getElementById("constraintsInput")?.value || "",
  };
}

function buildPurposeArtifact(inputs) {
  PURPOSE_GENERATION += 1;

  return {
    meta: {
      title: "Purpose Artifact — Outcome Declaration",
      generation: PURPOSE_GENERATION,
      timestamp: nowISO(),
    },
    declared: {
      outcome: inputs.outcome || "(unspecified)",
      asset: inputs.asset || "(unspecified)",
    },
    environment: {
      constraints: inputs.constraints || "(none)",
    },
    evaluation: {
      rule: "A must plausibly produce C within declared constraints",
      authority: "Human decision-maker",
    },
  };
}

function renderPurposeText(purpose) {
  return [
    purpose.meta.title,
    "",
    `Generation: ${purpose.meta.generation}`,
    `Timestamp: ${purpose.meta.timestamp}`,
    "",
    "1) Declared Outcome (C)",
    purpose.declared.outcome,
    "",
    "2) Available Asset (A)",
    purpose.declared.asset,
    "",
    "3) Environment & Constraints",
    purpose.environment.constraints,
    "",
    "4) Evaluation Rule",
    purpose.evaluation.rule,
    "",
    "5) Authority",
    purpose.evaluation.authority,
  ].join("\n");
}

(function init() {
  const bloomBtn = document.getElementById("bloomBtn");
  const output = document.getElementById("purposeOutput");
  const badge = document.getElementById("stateBadge");

  bloomBtn?.addEventListener("click", () => {
    const inputs = collectPurposeInputs();
    const artifact = buildPurposeArtifact(inputs);
    output.textContent = renderPurposeText(artifact);

    badge.textContent = "POST-BLOOM";
    badge.classList.remove("text-bg-secondary");
    badge.classList.add("text-bg-primary");

    console.log("PURPOSE_ARTIFACT_GENERATED", artifact);
  });
})();