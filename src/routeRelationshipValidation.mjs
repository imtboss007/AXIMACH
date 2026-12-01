const CONDITION_REQUIRED_TYPES = new Set(["conditional","rework","quality-inspection","hold-release","scrap-disposition"]);

/** Whether this relationship must carry an explicit acceptance, hold or disposition criterion. */
export function routeRelationshipRequiresCriteria(relationshipType, status) {
  return CONDITION_REQUIRED_TYPES.has(String(relationshipType || "").trim().toLowerCase())
    || String(status || "").trim() === "Conditional";
}

/** Reject decision, inspection, hold/release and scrap links without a human-readable rule. */
export function validateRouteRelationshipCriteria({ relationshipType, status, condition } = {}) {
  const requiresCriteria = routeRelationshipRequiresCriteria(relationshipType, status);
  const normalizedCondition = typeof condition === "string" ? condition.trim() : "";
  if (requiresCriteria && !normalizedCondition) {
    return { ok: false, reason: "condition-required" };
  }
  return { ok: true, reason: "" };
}
