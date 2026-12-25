import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Company Directory is a focused, paginated master-data workspace", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  assert.ok(workspace.includes('moduleId==="companies"?"company-directory-page ":""'));
  assert.ok(workspace.includes("company-directory-workbench"));
  assert.ok(workspace.includes("company-directory-grid"));
  assert.ok(workspace.includes("COMPANY_DIRECTORY_PAGE_SIZE = 6"));
  assert.ok(workspace.includes("visibleCompanies.map"));
  assert.ok(workspace.includes("company-directory-pagination"));
  assert.ok(workspace.includes('moduleId !== "companies" && moduleId !== "purchasing" && (moduleId!=="components" || componentViewMode==="advanced") && <aside className="surface-panel module-connection-panel">'));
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

test("Company Directory inherits global motion and VFX without duplicate local controls", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  const css = source("src/company-directory.css");
  assert.ok(workspace.includes("readExperiencePreferences"));
  assert.ok(workspace.includes("EXPERIENCE_CHANGE_EVENT"));
  assert.ok(workspace.includes('data-ax-motion={experiencePreferences.motion}'));
  assert.ok(workspace.includes('data-ax-vfx={experiencePreferences.vfx}'));
  assert.doesNotMatch(workspace, /saveExperiencePreferences|Company Directory motion|Company Directory visual effects/);
  assert.ok(css.includes('data-ax-vfx="off"'));
  assert.ok(css.includes('data-ax-vfx="ambient"'));
  assert.ok(css.includes('data-ax-vfx="showcase"'));
  assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
  assert.ok(!css.includes('infinite'));
  assert.ok(css.includes('--cd-muted:#b4c4d1'));
});

test("Company cards expose a stable Contact 360 hand-off with company context", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  const relationships = source("src/RelationshipWorkspaces.tsx");
  const app = source("src/App.tsx");
  assert.ok(workspace.includes('onSelectModule("contact360",{companyId:row.id,returnTo:"companies"})'));
  assert.ok(workspace.includes("company-directory-action-contacts"));
  assert.ok(relationships.includes("initialCompanyId?:string"));
  assert.ok(relationships.includes('linkedType:"company",linkedId:initialCompanyId'));
  assert.ok(app.includes("initialCompanyId={moduleContext.companyId}"));
});


test("Vendor Directory uses indexed filters, compact paging and no nested record scroller",()=>{
  const app=source("src/App.tsx");
  const visual=source("src/master-directory-design.css");
  assert.ok(app.includes("const vendorPeopleById=useMemo"));
  assert.ok(app.includes("const vendorProcessesById=useMemo"));
  assert.ok(app.includes("const visibleVendors=filtered.slice"));
  assert.ok(app.includes("vendor-directory-pagination"));
  assert.ok(!app.includes('<details className="vendor-sync-disclosure">'));
  assert.ok(visual.includes("max-height:none!important;height:auto!important;overflow:visible!important"));
});
