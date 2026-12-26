import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatePlannedCostAmount,
  validatePlannedCostRows,
  matchesPlannedCostPoLine
} from "../src/plannedCostLogic.mjs";

const validRow = {
  processDefinitionId: "process-milling",
  processType: "Milling",
  processCategory: "Machining",
  plannedQty: "250",
  unit: "piece",
  plannedRate: "18.50"
};

test("planned cost amount requires explicit quantity and rate and handles zero rate", () => {
  assert.equal(calculatePlannedCostAmount("", "10"), null);
  assert.equal(calculatePlannedCostAmount("10", ""), null);
  assert.equal(calculatePlannedCostAmount("0", "10"), null);
  assert.equal(calculatePlannedCostAmount("10", "-1"), null);
  assert.equal(calculatePlannedCostAmount("10", "0"), 0);
  assert.equal(calculatePlannedCostAmount("250", "18.50"), 4625);
  assert.equal(calculatePlannedCostAmount("1e309", "1"), null);
});

test("planned cost rows reject missing, negative and overflowing values", () => {
  const valid = validatePlannedCostRows([validRow]);
  assert.equal(valid.valid, true);
  assert.equal(valid.total, 4625);
  assert.equal(valid.validRows, 1);

  const blankRate = validatePlannedCostRows([{ ...validRow, plannedRate: "" }]);
  assert.equal(blankRate.valid, false);
  assert.ok(blankRate.errors.some(message => message.includes("enter a planned rate")));

  const negativeRate = validatePlannedCostRows([{ ...validRow, plannedRate: "-1" }]);
  assert.equal(negativeRate.valid, false);
  assert.ok(negativeRate.errors.some(message => message.includes("cannot be negative")));

  const badProcess = validatePlannedCostRows([{ ...validRow, processDefinitionId: "" }]);
  assert.equal(badProcess.valid, false);
  assert.ok(badProcess.errors.some(message => message.includes("Process Directory")));

  const overflow = validatePlannedCostRows([{ ...validRow, plannedQty: "1e308", plannedRate: "1e308" }]);
  assert.equal(overflow.valid, false);
  assert.ok(overflow.errors.some(message => message.includes("numeric range")));
});

test("PO-linked planned cost matches its exact saved line", () => {
  const po = {
    id: "po-1",
    companyId: "co-1",
    lines: [
      { id: "line-1", componentId: "component-1" },
      { id: "line-2", componentId: "component-1" }
    ]
  };
  const line = po.lines[0];
  const entry = {
    poId: "po-1",
    poLineId: "line-1",
    companyId: "co-1",
    componentId: "component-1"
  };
  assert.equal(matchesPlannedCostPoLine(entry, po, line), true);
  assert.equal(matchesPlannedCostPoLine(entry, po, po.lines[1]), false);
});

test("legacy PO-level costs are not double-assigned when a component has multiple lines", () => {
  const po = {
    id: "po-1",
    companyId: "co-1",
    lines: [
      { id: "line-1", componentId: "component-1" },
      { id: "line-2", componentId: "component-1" }
    ]
  };
  const legacy = { poId: "po-1", companyId: "co-1", componentId: "component-1" };
  assert.equal(matchesPlannedCostPoLine(legacy, po, po.lines[0]), false);
  assert.equal(matchesPlannedCostPoLine(legacy, po, po.lines[1]), false);
});

test("legacy PO-level cost is assigned when only one matching component line exists", () => {
  const po = {
    id: "po-1",
    companyId: "co-1",
    lines: [{ id: "line-1", componentId: "component-1" }]
  };
  const legacy = { poId: "po-1", companyId: "co-1", componentId: "component-1" };
  assert.equal(matchesPlannedCostPoLine(legacy, po, po.lines[0]), true);
});

test("component-wide benchmark without a PO stays available for that component", () => {
  const po = {
    id: "po-1",
    companyId: "co-1",
    lines: [
      { id: "line-1", componentId: "component-1" },
      { id: "line-2", componentId: "component-1" }
    ]
  };
  const generic = { componentId: "component-1" };
  assert.equal(matchesPlannedCostPoLine(generic, po, po.lines[0]), true);
  assert.equal(matchesPlannedCostPoLine(generic, po, po.lines[1]), true);
});
