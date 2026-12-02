import { getMachineAvailability, validateMachineSchedule } from "./machineMaintenance.mjs";

const active = rows => (Array.isArray(rows) ? rows : []).filter(row => row && !row.deletedAt);

/**
 * Human-approved preflight for a move from Planned to Queued.
 * This helper never sends commands to a CNC controller or robot.
 */
export function evaluateFactoryJobReadiness(operation, data, at = new Date().toISOString()) {
  const reasons = [];
  if (!operation || operation.deletedAt) return { ready: false, reasons: ["Operation is unavailable."], machine: null };
  if (operation.executionType === "Outsourced") return { ready: false, reasons: ["Outsourced operations are managed through vendor dispatch, not an internal machine queue."], machine: null };
  if (operation.status !== "Planned") reasons.push("Only Planned operations can be approved into the machine queue.");
  const machines = active(data?.machines);
  const machine = machines.find(row => row.id === operation.machineId) || null;
  if (!machine) reasons.push("Assign a registered machine before queue approval.");
  if (machine) {
    const availability = getMachineAvailability(machine, active(data?.maintenanceWorkOrders), active(data?.machineDowntime), at);
    if (availability.blocksProduction) reasons.push("Machine is unavailable: " + availability.status + ".");
    if (machine.processDefinitionIds?.length && operation.processDefinitionId && !machine.processDefinitionIds.includes(operation.processDefinitionId)) {
      reasons.push("Machine is not configured for this process capability.");
    }
    const schedule = validateMachineSchedule(operation, active(data?.operations), operation.id, active(data?.maintenanceWorkOrders), active(data?.machineDowntime));
    if (!schedule.ok) reasons.push("Machine schedule conflict: " + schedule.reason + ".");
  }
  for (const id of operation.toolingAssetIds || []) {
    const tool = active(data?.toolingAssets).find(row => row.id === id);
    if (!tool) reasons.push("A linked tooling asset is missing.");
    else {
      if (tool.status !== "Available") reasons.push("Tool " + tool.assetCode + " is not available (" + tool.status + ").");
      if (tool.toolLifeLimitMinutes > 0 && tool.toolLifeUsedMinutes >= tool.toolLifeLimitMinutes) reasons.push("Tool " + tool.assetCode + " has reached its recorded minute-life limit.");
      if (machine && tool.compatibleMachineIds?.length && !tool.compatibleMachineIds.includes(machine.id)) reasons.push("Tool " + tool.assetCode + " is not approved for the selected machine.");
    }
  }
  for (const id of operation.fixtureAssetIds || []) {
    const fixture = active(data?.fixtureAssets).find(row => row.id === id);
    if (!fixture) reasons.push("A linked fixture asset is missing.");
    else {
      if (fixture.status !== "Available") reasons.push("Fixture " + fixture.assetCode + " is not available (" + fixture.status + ").");
      if (fixture.maxUsageCycles > 0 && fixture.usageCycles >= fixture.maxUsageCycles) reasons.push("Fixture " + fixture.assetCode + " has reached its recorded usage-cycle limit.");
      if (machine && fixture.compatibleMachineIds?.length && !fixture.compatibleMachineIds.includes(machine.id)) reasons.push("Fixture " + fixture.assetCode + " is not approved for the selected machine.");
    }
  }
  if (["Quality hold", "Rejected", "Complete"].includes(operation.status)) reasons.push("Operation is on hold, rejected or already complete.");
  return { ready: reasons.length === 0, reasons, machine };
}

export function getFactoryAutonomySnapshot(data, at = new Date().toISOString()) {
  const machines = active(data?.machines);
  const operations = active(data?.operations);
  const workOrders = active(data?.maintenanceWorkOrders);
  const downtime = active(data?.machineDowntime);
  const inspections = active(data?.inspectionMeasurements);
  const machineStates = machines.map(machine => ({
    machine,
    availability: getMachineAvailability(machine, workOrders, downtime, at)
  }));
  const queue = operations
    .filter(operation => operation.executionType !== "Outsourced" && ["Planned", "Queued", "Running", "Quality hold"].includes(operation.status))
    .sort((a, b) => (Number(a.sequence) || 0) - (Number(b.sequence) || 0))
    .map(operation => ({ operation, readiness: evaluateFactoryJobReadiness(operation, data, at) }));
  const qualityFailures = inspections.filter(row => row.result === "Fail");
  const openQualityHolds = operations.filter(row => row.status === "Quality hold");
  return {
    machines: machineStates,
    queue,
    readyMachines: machineStates.filter(row => !row.availability.blocksProduction).length,
    blockedMachines: machineStates.filter(row => row.availability.blocksProduction).length,
    queuedOperations: queue.filter(row => row.operation.status === "Queued").length,
    plannedOperations: queue.filter(row => row.operation.status === "Planned").length,
    blockedJobs: queue.filter(row => row.operation.status === "Planned" && !row.readiness.ready).length,
    qualityExceptions: qualityFailures.length + openQualityHolds.length,
    openDowntime: downtime.filter(row => !row.endedAt).length,
    openMaintenance: workOrders.filter(row => ["Open", "In progress", "Waiting parts", "Planned"].includes(row.status)).length
  };
}
