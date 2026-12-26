export type PlannedCostDraftRow = {
  processDefinitionId?: string;
  processType?: string;
  processCategory?: string;
  plannedQty: string | number;
  plannedRate: string | number;
  unit: "piece" | "set" | string;
};

export declare function calculatePlannedCostAmount(quantity: unknown, rate: unknown): number | null;
export declare function validatePlannedCostRows(rows?: PlannedCostDraftRow[]): {
  valid: boolean;
  errors: string[];
  total: number;
  validRows: number;
};

export declare function matchesPlannedCostPoLine(
  entry: Record<string, unknown>,
  po: { id: string; companyId?: string; lines?: Array<{ id: string; componentId: string; deletedAt?: string }> },
  line: { id: string; componentId: string; deletedAt?: string },
  component?: { partNumber?: string; name?: string }
): boolean;
