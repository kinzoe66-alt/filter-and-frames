import { expressPSOM } from "../psarm-express.js";
import { applyLayout } from "../layout/fluent-layout.js";

export function render(psom, mountId) {
  const mount = document.getElementById(mountId);
  if (!mount) throw new Error("Mount point not found");
  const psarm = expressPSOM(psom);
  applyLayout(psarm, mount);
}
