#!/usr/bin/env node
/**
 * AXIMACH Design Intelligence CLI
 * Searches vendored, MIT-licensed UI/UX Pro Max catalogues without adding runtime dependencies.
 * Source: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data/design-intelligence/ui-ux-pro-max");

export const CATALOGS = Object.freeze({
  reasoning: { file: "ui-reasoning.csv", label: "UI reasoning profiles", expected: 194 },
  ux: { file: "ux-guidelines.csv", label: "UX guidelines", expected: 141 },
  styles: { file: "styles.csv", label: "Design styles", expected: 89 },
  motion: { file: "motion.csv", label: "Motion presets", expected: 20 },
  charts: { file: "charts.csv", label: "Chart types", expected: 25 },
  colors: { file: "colors.csv", label: "Product colour palettes", expected: 194 },
  typography: { file: "typography.csv", label: "Typography pairings", expected: 74 },
  reactPerformance: { file: "react-performance.csv", label: "React performance guidelines", expected: 44 },
  appInterface: { file: "app-interface.csv", label: "App interface guidelines", expected: 32 },
  react: { file: "react.csv", label: "React stack guidelines", expected: 66 },
  icons: { file: "icons.csv", label: "Curated icon records", expected: 105 },
  masterSpec: { file: "../aximach-master-spec-index.csv", label: "Original AXIMACH master-spec design and QA entries", expected: 521 },
  sourceRegister: { file: "../source-repository-status.csv", label: "Expanded source verification register (A-K, PowerSync successors and supplemental sources)", expected: 224 },
  recoveredTechniques: { file: "../recovered-github-techniques-441.csv", label: "Recovered 441-name GitHub design-technique catalogue", expected: 441 },
  recoveredAdoption: { file: "../recovered-technique-adoption-matrix.csv", label: "441-name AXIMACH adoption and workflow-fit decisions", expected: 441 }
});

const MANUFACTURING_CONTEXT = [
  "manufacturing", "factory", "shop floor", "production", "operations",
  "work order", "quality inspection", "quality control", "inventory",
  "materials", "bom", "process map", "route flow", "process route",
  "machine", "machine maintenance", "capacity", "vendor", "supplier",
  "dispatch", "transport", "costing", "industrial", "cnc", "vmc"
];

export function parseCsv(source) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') {
        if (source[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"' && field.length === 0) { quoted = true; continue; }
    if (ch === ",") { row.push(field); field = ""; continue; }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && source[i + 1] === "\n") i++;
      row.push(field);
      if (row.some(value => value.length > 0)) rows.push(row);
      row = [];
      field = "";
      continue;
    }
    field += ch;
  }
  if (quoted) throw new Error("Malformed CSV: unclosed quoted field");
  if (field.length || row.length) {
    row.push(field);
    if (row.some(value => value.length > 0)) rows.push(row);
  }
  if (!rows.length) return { headers: [], records: [] };
  const headers = rows[0].map(value => value.trim());
  const records = rows.slice(1).map(values => {
    const record = {};
    for (let i = 0; i < headers.length; i++) record[headers[i]] = values[i] ?? "";
    return record;
  });
  return { headers, records };
}

async function loadCatalog(name) {
  const config = CATALOGS[name];
  if (!config) throw new Error("Unknown catalogue: " + name);
  const source = await readFile(path.join(DATA, config.file), "utf8");
  const parsed = parseCsv(source);
  if (parsed.records.length !== config.expected) {
    throw new Error(config.file + ": expected " + config.expected + " records, found " + parsed.records.length);
  }
  return { name, ...config, ...parsed };
}

export async function summarizeCatalogs() {
  const summaries = [];
  for (const name of Object.keys(CATALOGS)) {
    const catalog = await loadCatalog(name);
    summaries.push({ name, label: catalog.label, records: catalog.records.length, columns: catalog.headers.length });
  }
  return summaries;
}

export async function reconcileInventoryCounts() {
  const summaries = await summarizeCatalogs();
  const byName = Object.fromEntries(summaries.map(item => [item.name, item.records]));
  const uiUxCatalogNames = [
    "reasoning", "ux", "styles", "motion", "charts", "colors", "typography",
    "reactPerformance", "appInterface", "react", "icons"
  ];
  const sourceRegister = await loadCatalog("sourceRegister");
  const originalSourceRows = sourceRegister.records.filter(row => Number(row.entry_id) >= 1 && Number(row.entry_id) <= 157);
  const powerSyncSuccessorRows = sourceRegister.records.filter(row => ["158", "159"].includes(String(row.entry_id)));
  const newSupplementalRows = sourceRegister.records.filter(row => Number(row.entry_id) >= 160);
  const supplementalRows = sourceRegister.records.filter(row => Number(row.entry_id) > 157);
  const countStatuses = rows => rows.reduce((counts, row) => {
    const status = row.investigation_status || "MISSING_STATUS";
    counts[status] = (counts[status] || 0) + 1;
    return counts;
  }, {});
  const uiUxProMaxRecords = uiUxCatalogNames.reduce((sum, name) => sum + (byName[name] || 0), 0);
  const masterSpecRecords = byName.masterSpec || 0;
  const recoveredTechniqueRecords = byName.recoveredTechniques || 0;
  const recoveredAdoptionRecords = byName.recoveredAdoption || 0;
  return {
    inventories: {
      masterSpecRecords,
      uiUxProMaxRecords,
      originalAtoKSourceRecords: originalSourceRows.length,
      powerSyncSuccessorRows: powerSyncSuccessorRows.length,
      newSupplementalSourceRows: newSupplementalRows.length,
      supplementalSourceRows: supplementalRows.length,
      currentSourceRegisterRows: sourceRegister.records.length,
      recoveredTechniqueRecords,
      recoveredAdoptionRecords
    },
    totals: {
      originalStructuredRecordCount: masterSpecRecords + uiUxProMaxRecords + originalSourceRows.length + recoveredTechniqueRecords,
      includingSupplementalSourceRows: masterSpecRecords + uiUxProMaxRecords + sourceRegister.records.length + recoveredTechniqueRecords
    },
    originalSourceStatuses: countStatuses(originalSourceRows),
    powerSyncSuccessorStatuses: countStatuses(powerSyncSuccessorRows),
    newSupplementalSourceStatuses: countStatuses(newSupplementalRows),
    currentSourceStatuses: countStatuses(sourceRegister.records),
    powerSyncSuccessorSources: powerSyncSuccessorRows.map(row => ({ entryId: row.entry_id, source: row.original_source_entry,
      status: row.investigation_status, licence: row.licence_status })),
    newSupplementalSources: newSupplementalRows.map(row => ({ entryId: row.entry_id, source: row.original_source_entry,
      status: row.investigation_status, licence: row.licence_status })),
    supplementalSources: supplementalRows.map(row => ({ entryId: row.entry_id, source: row.original_source_entry,
      status: row.investigation_status, licence: row.licence_status }))
  };
}

function normalizedTokens(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9+#.-]+/g, " ").trim().split(/\s+/).filter(token => token.length > 1);
}

function scoreRecord(record, terms, phrase) {
  const values = Object.entries(record).map(([key, value]) => ({
    key: key.toLowerCase(), value: String(value ?? "").toLowerCase()
  }));
  const blob = values.map(item => item.value).join(" ");
  let score = 0;
  if (phrase && blob.includes(phrase)) score += 8;
  for (const term of terms) {
    if (!term) continue;
    let found = false;
    for (const item of values) {
      if (item.value.includes(term)) {
        found = true;
        const important = /category|issue|keywords|recommended_pattern|best_chart_type|style_category|trigger|do_not_use_for|best_for/i.test(item.key);
        score += important ? 3 : 1;
      }
    }
    if (!found) score -= 0.25;
  }
  return score;
}

export async function searchCatalogs(query, options = {}) {
  const catalogNames = options.catalogs?.length ? options.catalogs : Object.keys(CATALOGS);
  const limit = Math.max(1, Math.min(50, Number(options.limit) || 15));
  const terms = [...new Set(normalizedTokens(query))];
  if (!terms.length) return [];
  const phrase = String(query).toLowerCase().trim();
  const results = [];
  for (const name of catalogNames) {
    const catalog = await loadCatalog(name);
    for (const record of catalog.records) {
      const score = scoreRecord(record, terms, phrase);
      if (score > 0) results.push({ catalog: name, score, record });
    }
  }
  return results.sort((a, b) => b.score - a.score || a.catalog.localeCompare(b.catalog)).slice(0, limit);
}

export async function manufacturingRecommendations(options = {}) {
  const query = options.query || MANUFACTURING_CONTEXT.join(" ");
  return searchCatalogs(query, {
    catalogs: options.catalogs || ["reasoning", "ux", "styles", "motion", "charts"],
    limit: options.limit || 25
  });
}

function printHelp() {
  console.log(`AXIMACH Design Intelligence
  node scripts/aximach-design-intelligence.mjs summary
  node scripts/aximach-design-intelligence.mjs reconcile
  node scripts/aximach-design-intelligence.mjs search "<keywords>" [--catalog reasoning,ux,styles,motion,charts] [--limit 15]
  node scripts/aximach-design-intelligence.mjs manufacturing [--limit 25]

Catalogues are sourced from nextlevelbuilder/ui-ux-pro-max-skill (MIT).
Search returns source records; it does not automatically apply styles or alter manufacturing workflows.`);
}

async function main(argv) {
  const [command, ...rest] = argv;
  if (!command || command === "help" || command === "--help") return printHelp();
  if (command === "summary") {
    console.log(JSON.stringify(await summarizeCatalogs(), null, 2));
    return;
  }
  if (command === "reconcile") {
    console.log(JSON.stringify(await reconcileInventoryCounts(), null, 2));
    return;
  }
  const readOption = (flag, fallback) => {
    const index = rest.indexOf(flag);
    return index >= 0 ? rest[index + 1] : fallback;
  };
  const limit = Number(readOption("--limit", "15"));
  let results;
  if (command === "manufacturing") {
    const custom = readOption("--query", null);
    results = await manufacturingRecommendations({ limit, query: custom || undefined });
  } else if (command === "search") {
    const query = rest.filter((value, index) => value !== "--catalog" && value !== "--limit" && rest[index - 1] !== "--catalog" && rest[index - 1] !== "--limit").join(" ");
    const catalogOption = readOption("--catalog", "");
    results = await searchCatalogs(query, { limit, catalogs: catalogOption ? catalogOption.split(",").filter(Boolean) : undefined });
  } else {
    throw new Error("Unknown command: " + command);
  }
  console.log(JSON.stringify(results, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => {
    console.error("Design intelligence failed:", error.message);
    process.exitCode = 1;
  });
}
