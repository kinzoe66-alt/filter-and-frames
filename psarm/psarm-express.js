export function expressPSOM(psom) {
  return {
    meta: {
      type: "PSARM",
      timestamp: new Date().toISOString()
    },
    structure: psom,
    status: "EXPRESSIBLE_NOT_EXECUTED"
  };
}
