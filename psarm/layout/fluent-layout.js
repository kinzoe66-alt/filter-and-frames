export function applyLayout(psarm, container) {
  container.innerHTML = "";
  psarm.structure.evaluation.forEach(e => {
    const section = document.createElement("section");
    section.innerHTML = `<h3>${e.area}</h3><p>Emphasis: ${e.emphasis}</p>`;
    container.appendChild(section);
  });
}
