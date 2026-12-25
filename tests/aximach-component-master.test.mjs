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
  assert.match(workspace, /componentViewMode==="advanced" && <details className="component-master-bulk-disclosure"/);
  assert.match(workspace, /componentViewMode==="advanced" && <details className="component-master-library-disclosure"/);
  assert.match(workspace, /moduleId !== "companies" && moduleId !== "purchasing" && moduleId !== "components"/);
  assert.match(workspace, /component-master-bulk-disclosure/);
  assert.match(css, /component-master-page\[data-component-view="simple"\]/);
});

test("Advanced column filters are progressive and component actions are compact at every viewport", () => {
  const workspace = source("src/ManufacturingMasterWorkspace.tsx");
  const css = source("src/company-directory.css");
  assert.match(workspace, /component-master-filters-disclosure/);
  assert.match(workspace, /onToggle=\{event=>setComponentFiltersOpen\(event\.currentTarget\.open\)\}/);
  assert.match(workspace, /componentFiltersOpen&&<div className="component-master-filter-content"/);
  assert.match(workspace, /component-master-filter-fields/);
  assert.match(workspace, /data-testid=\{"component-master-filter-field-"\+field\.id\}/);
  assert.match(workspace, /componentFilterOptions\[componentFilterField\]/);
  assert.match(workspace, /id=\{"component-master-"\+componentFilterField\+"-filter"\}/);
  const filterStart=workspace.indexOf("componentFiltersOpen&&<div className=\"component-master-filter-content");
  const filterPanel=workspace.slice(filterStart,workspace.indexOf("</details>",filterStart));
  assert.equal((filterPanel.match(/<SearchableMultiSelect/g)||[]).length, 1, "Only one searchable picker may mount in the Component Master filter panel.");
  assert.match(workspace, /activeComponentFilterCount/);
  assert.match(workspace, /No filters applied/);
  assert.match(workspace, /6 fields/);
  assert.match(workspace, /component-master-simple-actions component-master-advanced-actions/);
  assert.match(workspace, /aria-label=\{"More actions for "\+row\.partNumber\}/);
  assert.doesNotMatch(workspace, /module-record-card-actions component-master-advanced-actions/);
  assert.match(css, /component-master-filters-disclosure/);
  const masterCss=source("src/master-directory-design.css");
  assert.match(masterCss, /component-master-filter-fields/);
  assert.match(masterCss, /\.component-master-filter-fields button\.is-active/);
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


test("Purchase Orders leads with the saved register; bulk actions and More actions remain touch-accessible",()=>{
  const workspace=source("src/ManufacturingMasterWorkspace.tsx");
  const visual=source("src/master-directory-design.css");
  const register=workspace.indexOf('PURCHASE ORDER REGISTER');
  const list=workspace.indexOf('moduleId === "purchasing" && (filteredOrders.length ? <div className="module-record-list">');
  const bulk=workspace.indexOf('data-testid="purchase-order-bulk-actions"');
  assert.ok(register>=0&&list>register,"The Purchase Orders register must follow the filters.");
  assert.ok(bulk>list,"Bulk actions must follow the order list.");
  assert.ok(workspace.includes('moduleId !== "companies" && moduleId !== "purchasing"'),"Purchasing must not render the Next Workflow sidebar.");
  assert.ok(workspace.includes('aria-label={"More actions for "+row.number}'));
  assert.ok(visual.includes(".purchase-order-more>div{position:static;"));
  assert.ok(visual.includes(".purchase-order-more[open]{flex:1 0 100%;"));
});

test("Transport Directory uses search, collapsible location filters and compact selectable route rows",()=>{
  const workspace=source("src/TransportDirectoryWorkspace.tsx");
  const visual=source("src/master-directory-design.css");
  for(const token of ["selectedFromLocations","selectedToLocations","transport-filter-from","transport-filter-to","transport-selection-toolbar","transport-route-compact-card","routeFormOpen","transport-demo-disclosure"]) assert.ok(workspace.includes(token),"Missing compact transport element: "+token);
  assert.ok(visual.includes(".transport-filter-disclosure>summary"));
  assert.ok(visual.includes(".transport-route-grid.transport-route-list{display:flex;flex-direction:column;"));
  assert.ok(visual.includes(".transport-route-compact-main{display:grid;"));
  assert.ok(workspace.includes("selectedFromLocations, selectedToLocations, routeFilterIds"),"From/To location filters must invalidate the filtered-route memo.");
  assert.ok(visual.includes(".transport-route-compact-main>.transport-route-path"));
  assert.ok(visual.includes("writing-mode:horizontal-tb!important"));
  const theme=source("src/aximach-theme-studio.css");
  assert.ok(!theme.includes(".transport-vehicle-chip>span:last-child{color:#26394d!important"));
  assert.ok(!theme.includes(".transport-vehicle-chip.vehicle-heavy-tempo{"));
});


test("Purchase Orders uses a single searchable filter field and keeps reset semantics intact",()=>{
  const workspace=source("src/ManufacturingMasterWorkspace.tsx");
  const visual=source("src/master-directory-design.css");
  assert.match(workspace,/poFilterFields\.map\(field=>/);
  assert.match(workspace,/data-testid=\{"purchase-order-filter-field-"\+field\.id\}/);
  assert.match(workspace,/poFilterOptions\[poFilterField\]/);
  assert.match(workspace,/selectedPoFilterValues/);
  assert.match(workspace,/setActivePoFilterValues/);
  assert.match(workspace,/const clearPoFilters = \(\) =>/);
  const panel=workspace.slice(workspace.indexOf('className="po-filter-fields"'),workspace.indexOf('</details>',workspace.indexOf('className="po-filter-fields"')));
  assert.equal((panel.match(/<SearchableMultiSelect/g)||[]).length,1,"Purchase Orders must mount only the currently selected searchable filter.");
  assert.match(visual,/\.po-filter-fields/);
  assert.match(visual,/\.po-filter-fields button\.is-active/);
});

test("Searchable multi-select portal explicitly inherits the shell theme without relying on :has selectors",()=>{
  const picker=source("src/SearchableMultiSelect.tsx");
  const visual=source("src/master-directory-design.css");
  assert.match(picker,/data-theme=\{menuTheme\}/);
  assert.match(picker,/setMenuTheme\(appearance === "light" \? "light" : "dark"\)/);
  assert.doesNotMatch(picker,/autoFocus/);
  assert.match(picker,/const selectAllVisible = \(\) =>/);
  assert.match(visual,/\.ax-search-multi-menu\[data-theme="dark"\]/);
  assert.match(visual,/\.ax-search-multi-menu\[data-theme="light"\]/);
  assert.doesNotMatch(visual,/body:has\(\.app-shell/);
});


test("Select matches narrows an all-values filter to the current search results",()=>{
  const picker=source("src/SearchableMultiSelect.tsx");
  assert.match(picker,/const matchingOptions = useMemo\(\(\) =>/);
  assert.match(picker,/const filtered = useMemo\(\(\) => matchingOptions\.slice\(0, maxResults\)/);
  assert.match(picker,/const selectAllVisible = \(\) =>/);
  assert.match(picker,/const visibleIds = \(query\.trim\(\) \? matchingOptions : options\)/);
  assert.match(picker,/if \(emptyMeansAll && selected\.length === 0 && query\.trim\(\)\)/);
  assert.match(picker,/onChange\(visibleIds\)/);
  assert.match(picker,/matchingOptions\.length > filtered\.length/);
  assert.match(picker,/query\.trim\(\)\?"Select matches":"Select all"/);
  assert.match(picker,/data-theme=\{menuTheme\}/);
  assert.doesNotMatch(picker,/autoFocus/);
});


test("Mobile follow-up launcher keeps an accessible name with an icon-only footprint",()=>{
  const component=source("src/FollowUpAssignments.tsx");
  const visual=source("src/aximach-ui.css");
  assert.match(component,/aria-label=\{open\?"Close follow-up people":"Open follow-up people"\}/);
  assert.match(component,/className="ax-followup-assignment-trigger-label"/);
  assert.match(visual,/@media\(max-width:560px\)[\s\S]*?\.ax-followup-assignment-trigger\{[\s\S]*?width:48px!important;height:48px!important/);
  assert.match(visual,/bottom:calc\(env\(safe-area-inset-bottom,0px\) \+ 68px\)!important/);
  assert.match(visual,/\.purchase-order-page,.component-master-page,.transport-directory-page\{\s*padding-bottom:76px!important/);
});


test("Closing a searchable filter clears stale query state before its next opening",()=>{
  const picker=source("src/SearchableMultiSelect.tsx");
  assert.match(picker,/if \(!open\) \{\s*setQuery\(""\)/);
});
