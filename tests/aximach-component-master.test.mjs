import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Component Master resets to Simple on entry and offers an explicit Advanced view", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  const css = source("src/company-directory.css");
  assert.match(workspace, /useState<"simple"\|"advanced">\("simple"\)/);
  assert.doesNotMatch(workspace, /localStorage\.(?:getItem|setItem)\("aximach\.component-master\.view\.v1"/);
  assert.match(workspace, /if \(moduleId === "components"\) \{\s*setComponentViewMode\("simple"\)/);
  assert.match(workspace, /aria-label="Component Master view"/);
  assert.match(workspace, />Simple<\/button>/);
  assert.match(workspace, />Advanced<\/button>/);
  assert.match(workspace, /data-component-view=\{moduleId==="components"\?componentViewMode:undefined\}/);
  assert.match(workspace, /componentViewMode==="advanced" && <section className="surface-panel master-column-filters"/);
  assert.match(workspace, /componentViewMode==="advanced" && <div className="module-action-bar po-bulk-actions"/);
  assert.match(workspace, /componentViewMode==="advanced" && <details className="component-master-library-disclosure"/);
  assert.match(workspace, /moduleId!=="components" \|\| componentViewMode==="advanced"/);
  assert.match(css, /component-master-page\[data-component-view="simple"\]/);
});

test("Advanced column filters are progressive and component actions are compact at every viewport", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  const css = source("src/company-directory.css");
  assert.match(workspace, /component-master-filters-disclosure/);
  assert.match(workspace, /onToggle=\{event=>setComponentFiltersOpen\(event\.currentTarget\.open\)\}/);
  assert.match(workspace, /componentFiltersOpen&&<div className="contact360-filter-grid ax-search-filter-columns component-master-filter-grid"/);
  assert.match(workspace, /id="component-master-filter-field"/);
  assert.match(workspace, /componentFilterOptions\[componentFilterField\]/);
  assert.match(workspace, /id=\{"component-master-"\+componentFilterField\+"-filter"\}/);
  const filterPanel = workspace.slice(workspace.indexOf("componentFiltersOpen&&<div className=\"contact360-filter-grid"), workspace.indexOf("</details>", workspace.indexOf("componentFiltersOpen&&<div className=\"contact360-filter-grid")));
  assert.equal((filterPanel.match(/<SearchableMultiSelect/g)||[]).length, 1, "Only one searchable picker may mount in the Component Master filter panel.");
  assert.match(workspace, /activeComponentFilterCount/);
  assert.match(workspace, /No filters applied/);
  assert.match(workspace, /6 fields/);
  assert.match(workspace, /component-master-simple-actions component-master-advanced-actions/);
  assert.match(workspace, /aria-label=\{"More actions for "\+row\.partNumber\}/);
  assert.doesNotMatch(workspace, /module-record-card-actions component-master-advanced-actions/);
  assert.match(css, /component-master-filters-disclosure/);
  assert.match(css, /component-master-filter-field select/);
  assert.match(css, /grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css, /component-master-page\[data-component-view=\"advanced\"\] \.component-master-advanced-actions\{[\s\S]*?grid-column:1\/-1/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test("Simple component creation keeps required identifiers up front and folds away optional fields", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  for (const field of [
    'id="component-company"',
    "Component / part number *",
    "Component name *",
    "Drawing revision",
    "Drawing number / file reference",
    "Component price (₹)",
    "Price unit",
    "Optional engineering / purchase notes"
  ]) assert.ok(workspace.includes(field), "Missing component form field: " + field);
  assert.match(workspace, /component-master-optional-toggle/);
  assert.match(workspace, /showComponentOptionalFields/);
  assert.match(workspace, /componentViewMode==="advanced"\|\|showComponentOptionalFields/);
  assert.match(workspace, /setShowComponentOptionalFields\(false\)/);
  assert.match(workspace, /salePrice: Math\.max\(0, Number\(componentPriceInput\) \|\| 0\)/);
});

test("Simple component cards show core identity and fewer actions; specialist actions remain available under More or Advanced", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  assert.match(workspace, /component-master-list/);
  assert.match(workspace, /component-master-simple-actions/);
  assert.match(workspace, /className="component-master-edit" onClick=\{\(\)=>editComponent\(row\)\}>Edit<\/button>/);
  assert.match(workspace, /Process Plan/);
  assert.match(workspace, /<details className="component-master-more"/);
  for (const action of ["Save PDF","Export Excel","Logo Studio","Inventory","Costing","Delete component"]) {
    assert.ok(workspace.includes(action), "Missing More action: " + action);
  }
  assert.match(workspace, /component-master-advanced-actions/);
  assert.match(workspace, /linkedPOCount/);
  assert.match(workspace, /component-master-library-disclosure/);
  assert.match(workspace, /Mechanical icon library/);
  assert.match(workspace, /Search a part, add a new one, or open its process plan/);
  assert.match(workspace, /companyName\(c\.companyId\|\|""\)/);
  assert.match(workspace, /Search part number, name or company/);
  assert.match(workspace, /setPoComponentFilters\(navigationContext\?\.componentId/);
  assert.match(workspace, /onSelectModule\("purchasing",componentNavigationContext\(row\.id\)\)/);
});


test("Component Master paginates long result sets without hiding filtered matches",()=>{
  const workspace=source("src/ManufacturingMasterWorkspace.tsx"),css=source("src/company-directory.css");
  assert.match(workspace,/const COMPONENT_MASTER_PAGE_SIZE = 6/);
  assert.match(workspace,/const visibleComponents = filteredComponents\.slice\(componentPage\*COMPONENT_MASTER_PAGE_SIZE/);
  assert.match(workspace,/visibleComponents\.map\(row =>/);
  assert.doesNotMatch(workspace,/\{filteredComponents\.map\(row =>/);
  assert.match(workspace,/aria-label="Component pages"/);
  assert.match(workspace,/Previous component page/);
  assert.match(workspace,/Next component page/);
  assert.match(workspace,/setComponentPage\(0\)/);
  assert.match(workspace,/Select all matching/);
  assert.match(css,/\.component-master-page \.component-master-pagination/);
});


test("Searchable multi-select summaries avoid repeated full-option scans for large selections",()=>{
  const picker=source("src/SearchableMultiSelect.tsx");
  assert.match(picker,/useMemo\(\(\) => new Set\(selected\), \[selected\]\)/);
  assert.match(picker,/new Map\(options\.map\(option => \[option\.id, option\.label\]\)\)/);
  assert.match(picker,/selected\.length > 2 \? selected\.length \+ \" selected\"/);
  assert.doesNotMatch(picker,/selected\.map\(idValue => options\.find/);
});
