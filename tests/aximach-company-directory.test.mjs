import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Company Directory is a focused, paginated master-data workspace", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  assert.ok(workspace.includes('moduleId==="companies"?"company-directory-page"'));
  assert.ok(workspace.includes("company-directory-workbench"));
  assert.ok(workspace.includes("company-directory-grid"));
  assert.ok(workspace.includes("COMPANY_DIRECTORY_PAGE_SIZE = 6"));
  assert.ok(workspace.includes("visibleCompanies.map"));
  assert.ok(workspace.includes("company-directory-pagination"));
  assert.ok(workspace.includes('{moduleId !== "companies" && <aside className="surface-panel module-connection-panel">'));
});

test("Company cards retain edit, purchase-order and archive actions with stable record identity", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  for (const contract of [
    "data-record-id={row.id}",
    "onClick={()=>editCompany(row)}",
    'onClick={()=>onSelectModule("purchasing",{companyId:row.id})}',
    'onClick={()=>archive("companies",row.id)}',
    "linkedContacts.map(person=>person.name",
    "row.gstin",
    "row.contactPerson",
    "row.phone",
    "row.email",
    "row.address"
  ]) assert.ok(workspace.includes(contract), "Missing Company Directory contract: " + contract);
});

test("Company Directory motion and VFX reuse the shared, persistent AXIMACH experience preferences", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  const css = source("src/company-directory.css");
  assert.ok(workspace.includes("readExperiencePreferences"));
  assert.ok(workspace.includes("saveExperiencePreferences"));
  assert.ok(workspace.includes("EXPERIENCE_CHANGE_EVENT"));
  assert.ok(workspace.includes('aria-label="Company Directory motion"'));
  assert.ok(workspace.includes('aria-label="Company Directory visual effects"'));
  assert.ok(css.includes('data-ax-vfx="off"'));
  assert.ok(css.includes('data-ax-vfx="ambient"'));
  assert.ok(css.includes('data-ax-vfx="showcase"'));
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
  assert.ok(!css.includes('infinite'));
});
