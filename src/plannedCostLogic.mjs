function finiteInput(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const parsed = typeof value === "number" ? value : Number(String(value).trim());
  return Number.isFinite(parsed) ? parsed : null;
}

export function calculatePlannedCostAmount(quantity, rate) {
  const qty = finiteInput(quantity);
  const unitRate = finiteInput(rate);
  if (qty === null || qty <= 0 || unitRate === null || unitRate < 0) return null;
  const amount = qty * unitRate;
  if (!Number.isFinite(amount)) return null;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function validatePlannedCostRows(rows = []) {
  const errors = [];
  let total = 0;
  let validRows = 0;

  if (!Array.isArray(rows) || rows.length === 0) {
    return { valid: false, errors: ["Add at least one process cost row."], total: 0, validRows: 0 };
  }

  rows.forEach((row, index) => {
    const label = index === 0 ? "Primary process" : "Process row " + (index + 1);
    if (!String(row?.processDefinitionId || "").trim() ||
        !String(row?.processType || "").trim() ||
        !String(row?.processCategory || "").trim()) {
      errors.push(label + ": select a process from the Process Directory.");
    }

    const qty = finiteInput(row?.plannedQty);
    if (qty === null || qty <= 0) {
      errors.push(label + ": quantity must be a positive number.");
    }

    const rate = finiteInput(row?.plannedRate);
    if (rate === null) {
      errors.push(label + ": enter a planned rate. Enter 0 explicitly when no charge is planned.");
    } else if (rate < 0) {
      errors.push(label + ": planned rate cannot be negative.");
    }

    if (row?.unit !== "piece" && row?.unit !== "set") {
      errors.push(label + ": select a valid unit.");
    }

    if (qty !== null && qty > 0 && rate !== null && rate >= 0) {
      const amount = calculatePlannedCostAmount(qty, rate);
      if (amount === null) {
        errors.push(label + ": planned amount exceeds the supported numeric range.");
      } else {
        total += amount;
        validRows += 1;
      }
    }
  });

  if (!Number.isFinite(total)) {
    errors.push("The planned group total exceeds the supported numeric range.");
    total = 0;
  }

  return { valid: errors.length === 0, errors, total, validRows };
}

/**
 * Match one planned-cost benchmark to a PO line without assigning a legacy
 * PO-level record to multiple component lines.
 *
 * Explicit poLineId always wins. Legacy PO-level planned costs without a line ID
 * are assigned only when exactly one active line for that component exists.
 * PO-independent component benchmarks remain eligible for the component.
 */
export function matchesPlannedCostPoLine(entry, po, line, component) {
  if (!entry || !po || !line || line.deletedAt) return false;
  if (entry.poId && entry.poId !== po.id) return false;
  if (entry.companyId && entry.companyId !== po.companyId) return false;

  const componentMatches = entry.componentId
    ? entry.componentId === line.componentId
    : Boolean(component) && (
        String(entry.componentNumber || "").trim().toLowerCase() === String(component.partNumber || "").trim().toLowerCase() ||
        String(entry.componentName || "").trim().toLowerCase() === String(component.name || "").trim().toLowerCase()
      );
  if (!componentMatches) return false;

  if (entry.poLineId) return entry.poLineId === line.id && line.componentId === (entry.componentId || line.componentId);

  // A generic component benchmark (no PO link) retains its existing
  // component-wide behaviour. Exact PO-bound legacy records need a unique line.
  if (!entry.poId) return true;
  const matchingLines = (Array.isArray(po.lines) ? po.lines : [])
    .filter(candidate => candidate && !candidate.deletedAt && candidate.componentId === line.componentId);
  return matchingLines.length === 1 && matchingLines[0].id === line.id;
}
