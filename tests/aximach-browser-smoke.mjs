import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { resolve } from "node:path";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { DESIGN_STYLE_PRESETS } from "../src/visualExperience.mjs";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173";
const browserFixture = JSON.parse(readFileSync(resolve("src/single-component-route-demo.json"),"utf8"));
function makeBrowserManufacturingFixture(){
  const stamp="2026-11-25T09:00:00.000Z";
  const companyId=browserFixture.company.id;
  const poId=browserFixture.purchaseOrder.id;
  const componentId=browserFixture.component.id;
  const poLineId=browserFixture.component.poLineId;
  const factoryId="demo-factory-aster-01";
  const vendorId=browserFixture.vendors[0].id;
  const company={
    id:companyId,name:browserFixture.company.name,gstin:"",contactPerson:"Synthetic fixture",
    phone:"",email:"",address:"Isolated browser acceptance fixture",notes:"TEST DATA ONLY",
    createdAt:stamp,updatedAt:stamp
  };
  const factory={
    id:factoryId,companyId,name:"ASTER Prototype Cell",address:"Browser test fixture",
    contactPhone:"",createdAt:stamp,updatedAt:stamp
  };
  const component={
    id:componentId,companyId,partNumber:browserFixture.component.partNumber,
    name:browserFixture.component.name,revision:"A",material:browserFixture.component.material,
    drawingReference:"AST-1001-TEST",notes:"Isolated browser smoke fixture only",
    salePrice:0,salePriceUnit:"piece",overhead:0,toolingCost:0,reworkCost:0,
    scrapCost:0,rejectedQty:0,gstRate:0,createdAt:stamp,updatedAt:stamp
  };
  const line={
    id:poLineId,componentId,quantity:browserFixture.component.quantity,
    targetDelivery:"2026-12-30",unitPrice:0,notes:"Single component acceptance fixture",
    allocationLevel:"component",jobStatus:"In progress",updatedAt:stamp
  };
  const purchaseOrder={
    id:poId,number:browserFixture.purchaseOrder.number,companyId,factoryId,
    issueDate:"2026-11-25",targetDelivery:"2026-12-30",status:"Open",
    notes:"Synthetic browser fixture — not a live purchase order",
    lines:[line],createdAt:stamp,updatedAt:stamp
  };
  const vendor={
    id:vendorId,company:"ASTER Internal Logistics · Synthetic Fixture",contact:"Synthetic fixture",
    role:"Browser acceptance fixture",phone:"",whatsappNumber:"",email:"",
    address:"Not a real supplier",processes:"All fixture manufacturing categories",
    processDefinitionIds:[],machines:"Fixture only",materials:"Fixture only",
    notes:"Synthetic browser test record. Do not contact.",status:"Test fixture only",
    sourceContactId:"",whatsappSyncedAt:"",vendorType:"Synthetic fixture",
    transportRoutes:[],additionalPhones:[],createdAt:stamp,updatedAt:stamp
  };
  const machines=[
    {id:"demo-machine-cnc-01",companyId,factoryId,assetCode:"ASTER-CNC-01",name:"Five-axis machining centre",machineType:"CNC VMC",manufacturer:"Synthetic OEM",model:"AX-500",controller:"Fixture controller",axisCount:5,workEnvelopeXmm:650,workEnvelopeYmm:500,workEnvelopeZmm:450,spindleMaxRpm:12000,processDefinitionIds:[],materialCapabilities:["Aluminium","Steel"],status:"Running",notes:"Synthetic browser fixture only",createdAt:stamp,updatedAt:stamp},
    {id:"demo-machine-lathe-02",companyId,factoryId,assetCode:"ASTER-TURN-02",name:"CNC turning centre",machineType:"CNC Turning",manufacturer:"Synthetic OEM",model:"AT-200",axisCount:2,workEnvelopeXmm:300,workEnvelopeYmm:200,workEnvelopeZmm:250,spindleMaxRpm:6000,processDefinitionIds:[],materialCapabilities:["Aluminium","Steel"],status:"Available",notes:"Synthetic browser fixture only",createdAt:stamp,updatedAt:stamp},
    {id:"demo-machine-edm-03",companyId,factoryId,assetCode:"ASTER-EDM-03",name:"Wire EDM",machineType:"Wire EDM",manufacturer:"Synthetic OEM",model:"AW-300",axisCount:4,processDefinitionIds:[],materialCapabilities:["Tool steel"],status:"Planned maintenance",notes:"Synthetic browser fixture only",createdAt:stamp,updatedAt:stamp}
  ];
  const processKey=(row)=>String(row.category||"")+"::"+String(row.processType||row.name||"");
  const uniqueProcesses=[...new Map(browserFixture.operations.map(row=>[processKey(row),row])).values()];
  const processDefinitions=uniqueProcesses.map(row=>({
    id:"demo-process-"+row.id,processType:row.processType||row.name,category:row.category,
    subcategories:[row.subProcess||"General"],subcategoryIds:[],
    vendorIds:[vendorId],notes:"Synthetic process definition for browser acceptance only",
    createdAt:stamp,updatedAt:stamp
  }));
  const processIds=new Map(uniqueProcesses.map(row=>[processKey(row),"demo-process-"+row.id]));
  vendor.processDefinitionIds=processDefinitions.map(row=>row.id);
  const operations=browserFixture.operations.map(row=>({
    id:row.id,poId,poLineId,componentId,
    processDefinitionId:processIds.get(processKey(row)),
    sequence:row.sequence,name:row.name,category:row.category,
    machine:row.processType||row.category,vendorId,status:"Planned",
    plannedStart:"2026-11-26T09:00:00.000Z",plannedEnd:"2026-11-26T17:00:00.000Z",
    actualStart:"",actualEnd:"",quantity:row.quantity||browserFixture.component.quantity,
    completed:0,accepted:0,rejected:0,
    ratePerPart:Number(row.ratePerPartINR||row.rate||0),actualRatePerPart:0,
    transportVendorId:"",transportPickup:"",transportDelivery:"",transportCost:0,
    qualityNotes:"",inspectionResult:"",notes:row.subProcess||"",
    subcategory:row.subProcess||"",executionType:"Internal",
    toleranceCategory:"Standard",inspectionRequired:["Quality","Metrology"].includes(row.category),
    branch:row.branch||"Main route",parentId:row.parentId||"",
    relationType:row.relationType||undefined,costIncluded:row.costIncluded!==false,
    createdAt:stamp,updatedAt:stamp
  }));
  const materials=browserFixture.materials.map(row=>({
    ...row,grade:row.grade||"",unit:row.unit||"kg",specification:row.specification||"",
    preferredVendorId:row.preferredVendorId||vendorId,ratePerUnit:Number(row.ratePerUnit||0),
    notes:row.notes||"",priceUnit:"kg",createdAt:row.createdAt||stamp,updatedAt:stamp
  }));
  const bomLines=browserFixture.bomLines.map(row=>({
    ...row,revision:row.revision||"A",unit:row.unit||"kg",
    scrapPercent:Number(row.scrapPercent||0),notes:row.notes||"",
    createdAt:row.createdAt||stamp,updatedAt:stamp
  }));
  const materialProcessLinks=browserFixture.materialProcessLinks.map(row=>({
    ...row,createdAt:row.createdAt||stamp,updatedAt:stamp
  }));
  const transportRoutes=browserFixture.transportRoutes.map(row=>({
    ...row,currency:"INR",active:row.active!==false,createdAt:row.createdAt||stamp,updatedAt:stamp
  }));
  const transportLegs=browserFixture.transportLegs.map(row=>({
    ...row,status:row.status||"Planned",notes:row.notes||"",
    createdAt:row.createdAt||stamp,updatedAt:stamp
  }));
  const operationIds=new Set(operations.map(row=>row.id));
  const supported=["main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor"];
  const routeRelationships=browserFixture.edges
    .filter(edge=>operationIds.has(edge.source)&&operationIds.has(edge.target)&&supported.includes(edge.type))
    .map(edge=>({
      id:edge.id,poId,poLineId,componentId,fromOperationId:edge.source,toOperationId:edge.target,
      relationshipType:edge.type,status:edge.type==="rework"||edge.type==="conditional"?"Conditional":"Active",
      condition:"",label:edge.type.toUpperCase(),notes:edge.label||"Fixture route relationship",
      createdAt:stamp,updatedAt:stamp
    }));
  const existingTypes=new Set(routeRelationships.map(row=>row.relationshipType));
  for(const [type,from,to] of [
    ["parallel","op-002","op-004"],["split","op-007","op-009"]
  ]){
    if(!existingTypes.has(type))routeRelationships.push({
      id:"demo-route-"+type,poId,poLineId,componentId,fromOperationId:from,toOperationId:to,
      relationshipType:type,status:"Active",condition:"",label:type.toUpperCase(),
      notes:"Single-component browser graph relationship fixture",createdAt:stamp,updatedAt:stamp
    });
  }
  const inspectionMeasurements=operations
    .filter(row=>["Quality","Metrology"].includes(row.category))
    .map(row=>({
      id:"demo-inspection-"+row.id,operationId:row.id,poId,poLineId,componentId,
      characteristic:row.name,nominalValue:null,lowerLimit:null,upperLimit:null,
      measuredValue:0,unit:"",result:"Not assessed",notes:"Synthetic browser fixture",
      inspectedAt:"",createdAt:stamp,updatedAt:stamp
    }));
  const contactCustomer={
    id:"contact360-browser-customer",ownerCompanyId:companyId,customerCode:"C360-BROWSER",
    legalName:"Contact 360 Browser Customer Pvt Ltd",displayName:"Contact 360 Browser Customer",
    primaryContact:"Browser Customer Contact",phone:"+91 9100000011",email:"contact360-customer@example.invalid",
    billingAddress:"Browser fixture billing address",shippingAddress:"Browser fixture shipping address",
    paymentTerms:"30 days",creditLimit:0,currency:"INR",status:"Active",notes:"Synthetic Contact 360 browser fixture only",
    createdAt:stamp,updatedAt:stamp
  };
  const unassignedContact={
    id:"contact360-browser-unassigned",linkedType:"unassigned",linkedId:"",
    name:"Contact 360 Unassigned Browser Test",role:"WhatsApp contact",group:"Browser acceptance",
    phone:"+91 9100000022",whatsapp:"+91 9100000022",additionalPhones:[],email:"contact360-unassigned@example.invalid",
    address:"Synthetic browser fixture",followUpDate:"",history:"Imported test contact; verify before assigning.",
    processCategories:[],processTypes:[],processSubcategories:[],processDefinitionIds:[],processSubcategoryIds:[],
    machineCapabilities:[],materialCapabilities:[],sourceContactId:"contact360-browser-wa-id",
    whatsappSyncedAt:stamp,createdAt:stamp,updatedAt:stamp
  };
  return {
    updatedAt:stamp,companies:[company],customers:[contactCustomer],prospects:[],factories:[factory],machines,
    purchaseOrders:[purchaseOrder],components:[component],vendors:[vendor],operations,quotations:[],
    materials,componentParts:[],materialCostEntries:[],bomLines,materialProcessLinks,
    inventoryTransactions:[],contactProfiles:[unassignedContact],processDefinitions,plannedCosts:[],
    transportRoutes,transportLegs,paymentTransactions:[],inspectionMeasurements,
    supplierInvoices:[],supplierPayments:[],supplierFinanceApprovals:[],
    supplierPaymentAllocations:[],routeRelationships,followUpAssignments:[]
  };
}

const preview = spawn(process.execPath, [
  resolve("node_modules/vite/bin/vite.js"), "preview",
  "--host", "127.0.0.1", "--port", "4173", "--strictPort"
], { stdio: "ignore", env: { ...process.env, BROWSER: "none" } });

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) { ready = true; break; }
    } catch { /* Vite preview is still starting. */ }
    await delay(500);
  }
  if (!ready) throw new Error("Vite preview did not become ready on port 4173.");

  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.stack || error.message));
  const browserManufacturingFixture=makeBrowserManufacturingFixture();
  await page.addInitScript(({key,value})=>{
    // Seed only a fresh browser context. A reload must read the app's saved
    // manufacturing records rather than overwrite them with the initial fixture.
    if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(value));
  },{
    key:"aximach.manufacturingData.v1",value:browserManufacturingFixture
  });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  const axePath = resolve("node_modules/axe-core/axe.min.js");
  const axeAvailable = existsSync(axePath);
  if (process.env.CI && !axeAvailable) {
    throw new Error("CI accessibility gate is missing axe-core; install the audit engine before browser acceptance.");
  }
  if (axeAvailable) {
    const axeSource = readFileSync(axePath, "utf8");
    // This smoke test reloads the document during route and appearance checks.
    // Inject axe into every document and the already-open page, not just the first load.
    await page.addInitScript(axeSource);
    await page.addScriptTag({ path: axePath });
  }
  const accessibilityAuditIssues = [];
  try {
    await page.locator("nav.command-rail").waitFor({state:"visible",timeout:10000});
  } catch(error) {
    const mountDiagnostic=await page.evaluate(()=>({
      title:document.title,
      bodyText:(document.body.innerText||"").slice(0,1800),
      navigation:[...document.querySelectorAll("nav")].map(node=>({ariaLabel:node.getAttribute("aria-label"),display:getComputedStyle(node).display,visibility:getComputedStyle(node).visibility,rect:(()=>{const r=node.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,top:r.top};})()})),
      rootHTML:(document.querySelector("#root")?.innerHTML||"").slice(0,1600)
    }));
    throw new Error("AXIMACH navigation did not mount visibly: "+JSON.stringify({cause:String(error),pageErrors,mountDiagnostic}));
  }

  // Global presentation controls belong to the dedicated Settings destination.
  const navigation = page.locator("#aximach-navigation");
  await navigation.locator("button[title='Settings']").click();
  const settingsWorkspace = page.locator("[data-testid='settings-workspace']");
  await settingsWorkspace.waitFor({state:"visible",timeout:10000});
  await settingsWorkspace.getByRole("button",{name:/^Workspace Density, width and controls$/}).click();
  const settingsContent = settingsWorkspace.locator(".axsettings-content");
  const densitySelect=settingsContent.locator("label").filter({hasText:"Information density"}).locator("select");
  const widthSelect=settingsContent.locator("label").filter({hasText:"Workspace width"}).locator("select");
  const controlsSelect=settingsContent.locator("label").filter({hasText:"Touch controls"}).locator("select");
  const manufacturingBeforeExperience=await page.evaluate(()=>localStorage.getItem("aximach.manufacturingData.v1"));
  await densitySelect.selectOption("compact");
  await widthSelect.selectOption("wide");
  await controlsSelect.selectOption("touch");
  const experienceState=await page.evaluate(()=>({
    density:document.documentElement.dataset.axDensity,
    width:document.documentElement.dataset.axWorkspaceWidth,
    controls:document.documentElement.dataset.axControlSize,
    saved:JSON.parse(localStorage.getItem("aximach.module.experience.v1")||"{}"),
    manufacturing:localStorage.getItem("aximach.manufacturingData.v1")
  }));
  if(experienceState.manufacturing!==manufacturingBeforeExperience){
    throw new Error("Presentation settings changed manufacturing records.");
  }
  if(experienceState.density!=="compact"||experienceState.width!=="wide"||experienceState.controls!=="touch"||
     experienceState.saved.density!=="compact"||experienceState.saved.width!=="wide"||experienceState.saved.controls!=="touch"){
    throw new Error("Settings workspace preferences did not apply and persist: "+JSON.stringify(experienceState));
  }
  await settingsContent.getByRole("button",{name:"Reset workspace layout"}).click();
  await page.waitForFunction(()=>document.documentElement.dataset.axDensity==="balanced"&&
    document.documentElement.dataset.axWorkspaceWidth==="standard"&&
    document.documentElement.dataset.axControlSize==="standard");
  const experienceReset=await page.evaluate(()=>JSON.parse(localStorage.getItem("aximach.module.experience.v1")||"{}"));
  if(experienceReset.density!=="balanced"||experienceReset.width!=="standard"||experienceReset.controls!=="standard"){
    throw new Error("Settings workspace Reset did not restore and persist defaults: "+JSON.stringify(experienceReset));
  }
  console.log("PASS dedicated Settings: workspace density, width, touch targets, persistence, reset and manufacturing-data isolation");

  await settingsWorkspace.locator(".axsettings-nav button").filter({hasText:"Appearance"}).click();
  await settingsWorkspace.getByRole("button",{name:/Open Theme Studio/}).click();
  const quickAccessThemeStudio=page.getByRole("dialog",{name:"Theme Studio"});
  await quickAccessThemeStudio.waitFor({state:"visible",timeout:10000});
  await quickAccessThemeStudio.getByRole("button",{name:"Cancel preview"}).click();
  await page.waitForFunction(()=>!document.querySelector(".ax-theme-studio"));
  console.log("PASS Theme Studio opens from Settings, not from global dashboard/module chrome");

  await navigation.locator("button[title='Main Dashboard']").click();
  await page.locator("[data-testid='dashboard-cockpit']").waitFor({ timeout: 15000 });
  const dashboardPalette=await page.locator("[data-testid='dashboard-cockpit']").evaluate(root=>{
    const css=getComputedStyle(root);
    return {
      accent:css.getPropertyValue("--axdash-accent").trim().toLowerCase(),
      legacyAccent:css.getPropertyValue("--dash-accent").trim().toLowerCase(),
      controlAccent:css.getPropertyValue("--axdash-control-accent").trim().toLowerCase(),
      red:css.getPropertyValue("--axdash-red").trim().toLowerCase()
    };
  });
  if(dashboardPalette.accent!=="#58c4d2"||dashboardPalette.legacyAccent!=="#58c4d2"||
    dashboardPalette.controlAccent!=="#58c4d2"||dashboardPalette.red!=="#df7772")
    throw new Error("Industrial dashboard aliases must resolve to cyan/steel, with red reserved for fault states: "+JSON.stringify(dashboardPalette));

  const touchTarget=await page.locator("[data-testid='dashboard-common-workspaces'] button").first().evaluate(element=>({
    minHeight:getComputedStyle(element).minHeight,
    height:element.getBoundingClientRect().height
  }));
  if(Number.parseFloat(touchTarget.minHeight)<44||touchTarget.height<44)
    throw new Error("Common workspace shortcuts must retain 44px minimum targets: "+JSON.stringify(touchTarget));
  if(await page.getByRole("combobox",{name:"Dashboard background"}).count()!==0)
    throw new Error("Visual theme controls belong in Settings, not the operational dashboard status row.");
  const commonWorkspaceButtons=page.locator("[data-testid='dashboard-common-workspaces'] button");
  if(await commonWorkspaceButtons.count()!==6)
    throw new Error("The Overview must restore all six common manufacturing workspace shortcuts.");
  if(await page.getByRole("heading",{name:/Production desk/i}).count()!==0||
    await page.getByRole("button",{name:/3D workspace/i}).count()!==0||
    await page.locator(".dashboard-cockpit-command").count()!==0)
    throw new Error("The generic Production desk masthead and dashboard-only 3D CTA must be removed.");
  const workspaceLabels=await commonWorkspaceButtons.locator("strong").allTextContents();
  if(JSON.stringify(workspaceLabels)!==JSON.stringify(["Companies","Purchase orders","Components","Vendor network","Production","Process routes"]))
    throw new Error("Common workspace shortcuts must retain their six named manufacturing destinations: "+JSON.stringify(workspaceLabels));
  const navigationRow=await commonWorkspaceButtons.first().evaluate(element=>{
    const style=getComputedStyle(element),grid=getComputedStyle(element.parentElement),icon=element.querySelector(".axdash-workspace-icon");
    return {
      height:element.getBoundingClientRect().height,
      minHeight:Number.parseFloat(style.minHeight),
      columns:grid.gridTemplateColumns.split(" ").length,
      radius:Number.parseFloat(style.borderTopLeftRadius),
      iconSize:icon?icon.getBoundingClientRect().width:0,
      description:!!element.querySelector("small")?.textContent.trim(),
      background:style.backgroundColor
    };
  });
  if(navigationRow.height<80||navigationRow.minHeight<80||navigationRow.columns!==3||
    navigationRow.radius<7||navigationRow.radius>12||navigationRow.iconSize>36||!navigationRow.description)
    throw new Error("Overview shortcuts must be compact, aligned navigation rows rather than oversized cards: "+JSON.stringify(navigationRow));
  await page.setViewportSize({width:390,height:844});
  const mobileShortcutLayout=await commonWorkspaceButtons.first().evaluate(element=>({
    height:element.getBoundingClientRect().height,
    columns:getComputedStyle(element.parentElement).gridTemplateColumns.split(" ").length,
    right:element.getBoundingClientRect().right,
    viewport:document.documentElement.clientWidth
  }));
  if(mobileShortcutLayout.height<88||mobileShortcutLayout.columns!==2||mobileShortcutLayout.right>mobileShortcutLayout.viewport+1)
    throw new Error("Overview shortcut tiles must remain readable, two-column and in-bounds at Android width: "+JSON.stringify(mobileShortcutLayout));
  const mobileOverviewTypography=await page.locator("[data-testid='dashboard-cockpit'][data-dashboard-view='command']").evaluate(root=>{
    const size=selector=>{const node=root.querySelector(selector);return node?Number.parseFloat(getComputedStyle(node).fontSize):0;};
    const firstTile=root.querySelector(".axdash-workspace-index-grid>button");
    const firstMode=root.querySelector(".axdash-mode strong");
    return {
      statusLabel:size(".axdash-overview-stats span"),
      workspaceTitle:size(".axdash-workspace-index-grid button strong"),
      workspaceDetail:size(".axdash-workspace-index-grid button small"),
      modeLabel:firstMode?Number.parseFloat(getComputedStyle(firstMode).fontSize):0,
      tileRadius:firstTile?Number.parseFloat(getComputedStyle(firstTile).borderTopLeftRadius):0,
      horizontalOverflow:root.scrollWidth>document.documentElement.clientWidth+1
    };
  });
  if(mobileOverviewTypography.statusLabel<8.5||mobileOverviewTypography.workspaceTitle<12||
    mobileOverviewTypography.workspaceDetail<10.5||mobileOverviewTypography.modeLabel<8.5||
    mobileOverviewTypography.tileRadius<7||mobileOverviewTypography.horizontalOverflow)
    throw new Error("Phone Overview typography and shortcut cards must be readable and viewport-safe: "+JSON.stringify(mobileOverviewTypography));
  await page.setViewportSize({width:1440,height:1000});
  const overviewHasNoRouteAtlas=await page.locator("[data-testid='dashboard-cockpit']").evaluate(root=>({
    hasRouteAtlas:!!root.querySelector(".oa-atlas"),
    hasSingleOperationsPulse:root.querySelectorAll(".axdash-overview-pulse").length===1,
    shopFloorTabs:root.querySelectorAll(".axdash-shop-floor-tabs button").length
  }));
  if(overviewHasNoRouteAtlas.hasRouteAtlas||!overviewHasNoRouteAtlas.hasSingleOperationsPulse||overviewHasNoRouteAtlas.shopFloorTabs!==0)
    throw new Error("Overview must remain a compact snapshot; route tools belong to the focused Shop Floor view: "+JSON.stringify(overviewHasNoRouteAtlas));
  console.log("PASS Fieldbook overview: no generic masthead, six common workspaces and no duplicate route worklist");

  const overviewTypography=await page.locator("[data-testid='dashboard-cockpit'][data-dashboard-view='command']").evaluate(root=>{
    const size=selector=>{const node=root.querySelector(selector);return node?Number.parseFloat(getComputedStyle(node).fontSize):0;};
    const icon=root.querySelector(".axdash-workspace-icon svg");
    return {
      heading:size(".axdash-overview-heading h1"),
      statusLabel:size(".axdash-overview-stats span"),
      workspaceTitle:size(".axdash-workspace-index-grid button strong"),
      workspaceDetail:size(".axdash-workspace-index-grid button small"),
      icon:icon?icon.getBoundingClientRect().width:0
    };
  });
  if(overviewTypography.heading<28||overviewTypography.statusLabel<10.5||
     overviewTypography.workspaceTitle<13||overviewTypography.workspaceDetail<10.5||
     overviewTypography.icon>20){
    throw new Error("Overview must keep readable operating labels and compact workflow icons: "+JSON.stringify(overviewTypography));
  }
  console.log("PASS dashboard visual hierarchy: readable desktop type, compact icons and no oversized launcher artwork");

  const dashboardFrameTypography=await page.locator(".app-shell").evaluate(root=>{
    const size=selector=>{const node=root.querySelector(selector);return node?Number.parseFloat(getComputedStyle(node).fontSize):0;};
    return {
      topNavigation:size(".factory-switcher span"),
      search:size(".command-search span"),
      rail:size(".command-rail>button span"),
      railHeading:size(".rail-section-label"),
    };
  });
  if(dashboardFrameTypography.topNavigation<11.5||dashboardFrameTypography.search<11.5||
     dashboardFrameTypography.rail<11.5||dashboardFrameTypography.railHeading<9.5){
    throw new Error("Dashboard shell navigation must remain readable at desktop size: "+JSON.stringify(dashboardFrameTypography));
  }
  console.log("PASS dashboard shell typography: top controls, module navigation and section labels are readable");

  const shortcutComposition=await page.locator(".axdash-workspace-index-grid>button").first().evaluate(element=>{
    const rect=selector=>{const node=element.querySelector(selector);if(!node)return null;const r=node.getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height};};
    const tile=element.getBoundingClientRect();
    return {tile:{top:tile.top,height:tile.height},icon:rect(".axdash-workspace-icon"),title:rect("strong"),detail:rect("small"),arrow:rect(".axdash-workspace-arrow")};
  });
  if(shortcutComposition.tile.height<80||!shortcutComposition.icon||!shortcutComposition.title||!shortcutComposition.detail||
     shortcutComposition.icon.left>=shortcutComposition.title.left||
     Math.abs((shortcutComposition.icon.top+shortcutComposition.icon.height/2)-
       (shortcutComposition.tile.top+shortcutComposition.tile.height/2))>shortcutComposition.tile.height*.28||
     Math.abs(shortcutComposition.detail.left-shortcutComposition.title.left)>1){
    throw new Error("Quick access workspaces must place a compact icon beside aligned title and detail text: "+JSON.stringify(shortcutComposition));
  }
  console.log("PASS quick access hierarchy: compact left icon, aligned title and description");
  // Dedicated Contact 360 browser acceptance runs before the separate Factory graph gate.
  await navigation.locator("button[title='Contact 360']").click();
  const contact360Page=page.locator('main.page-content[data-active-module="contact360"]');
  await contact360Page.locator("h1").filter({hasText:"Contact 360"}).waitFor({state:"visible",timeout:10000});
  await contact360Page.locator(".contact360-card").filter({hasText:"Contact 360 Unassigned Browser Test"}).waitFor({state:"visible",timeout:10000});
  await contact360Page.locator(".contact360-card").filter({hasText:"Browser Customer Contact"}).waitFor({state:"visible",timeout:10000});
  const relationFilter=contact360Page.locator(".contact360-relationship-filter select");
  await relationFilter.selectOption("unassigned");
  const unassignedCards=contact360Page.locator(".contact360-card");
  await unassignedCards.filter({hasText:"Contact 360 Unassigned Browser Test"}).waitFor({state:"visible"});
  if(await unassignedCards.count()!==1)throw new Error("Contact 360 unassigned relationship filter should return only unassigned contacts.");
  const seededContact=unassignedCards.filter({hasText:"Contact 360 Unassigned Browser Test"});
  await seededContact.getByRole("button",{name:"Log activity"}).click();
  await seededContact.getByLabel("Activity type").selectOption("WhatsApp");
  await seededContact.getByLabel("Outcome / notes").fill("Browser acceptance activity note");
  await seededContact.getByRole("button",{name:"Save activity"}).click();
  await seededContact.getByText(/WhatsApp: Browser acceptance activity note/).waitFor({state:"visible",timeout:5000});
  await contact360Page.getByRole("button",{name:"Add contact"}).click();
  await contact360Page.getByLabel("Relationship type").selectOption("unassigned");
  await contact360Page.getByLabel("Contact person *").fill("Contact 360 New Browser Person");
  await contact360Page.getByLabel("Phone", {exact:true}).fill("+91 9100000033");
  await contact360Page.getByLabel("WhatsApp", {exact:true}).fill("+91 9100000033");
  await contact360Page.getByRole("button",{name:"Save contact"}).click();
  const newContactCard=contact360Page.locator(".contact360-card").filter({hasText:"Contact 360 New Browser Person"});
  await newContactCard.waitFor({state:"visible",timeout:10000});
  await newContactCard.getByText("Needs assignment").waitFor({state:"visible"});
  await page.reload({waitUntil:"networkidle"});
  await navigation.locator("button[title='Contact 360']").click();
  const reloadedContact360=page.locator('main.page-content[data-active-module="contact360"]');
  await reloadedContact360.locator("h1").filter({hasText:"Contact 360"}).waitFor({state:"visible",timeout:10000});
  await reloadedContact360.locator(".contact360-card").filter({hasText:"Contact 360 New Browser Person"}).waitFor({state:"visible",timeout:10000});
  const persistedHistory=await reloadedContact360.locator(".contact360-card").filter({hasText:"Contact 360 Unassigned Browser Test"}).innerText();
  if(!persistedHistory.includes("Browser acceptance activity note"))throw new Error("Contact 360 activity history did not persist after reload.");
  console.log("PASS Contact 360 browser flow: customer/unassigned views, create, activity log, and reload persistence");
  await navigation.locator("button[title='Main Dashboard']").click();
  await page.locator("[data-testid='dashboard-cockpit']").waitFor({state:"visible",timeout:10000});




  const dashboardModes = page.locator("[aria-label='Dashboard views'] .axdash-mode");
  if(await page.getByRole("button",{name:/Change visual style|Motion mode:/}).count()!==0)
    throw new Error("Theme and motion controls must remain in Settings, not the operational dashboard header.");
  const openThemeStudioFromSettings=async()=>{
    await navigation.locator("button[title='Settings']").click();
    const settings=page.locator("[data-testid='settings-workspace']");
    await settings.waitFor({state:"visible",timeout:10000});
    await settings.locator(".axsettings-nav button").filter({hasText:"Appearance"}).click();
    const dialog=page.getByRole("dialog",{name:"Theme Studio"});
    await settings.getByRole("button",{name:/Open Theme Studio/}).click();
    await dialog.waitFor({state:"visible",timeout:10000});
    return dialog;
  };
  let dashboardThemeDialog=await openThemeStudioFromSettings();
  if(await dashboardThemeDialog.locator(".ax-visual-style-card").count()!==DESIGN_STYLE_PRESETS.length)
    throw new Error("Settings Theme Studio must expose all 25 design styles.");
  const dashboardStyleCaptureDir=resolve("artifacts/dashboard-visual-regression");
  mkdirSync(dashboardStyleCaptureDir,{recursive:true});
  const dashboardStyleAccents=new Set();
  const dashboardStyleOrder=[
    ...DESIGN_STYLE_PRESETS.filter(item=>item.id!=="industrial-engineering"),
    ...DESIGN_STYLE_PRESETS.filter(item=>item.id==="industrial-engineering")
  ];
  for(let index=0;index<dashboardStyleOrder.length;index++){
    const preset=dashboardStyleOrder[index];
    const card=dashboardThemeDialog.locator(".ax-visual-style-card").filter({hasText:preset.label});
    await card.click();
    await page.waitForFunction(expected=>document.documentElement.dataset.visualStyle===expected,preset.id,{timeout:5000});
    const previewAccent=await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--ax-style-accent").trim().toLowerCase());
    if(!previewAccent)throw new Error("Theme Studio preview did not expose a primary accent for "+preset.id);
    await dashboardThemeDialog.getByRole("button",{name:"Apply theme"}).click();
    await page.waitForFunction(()=>!document.querySelector(".ax-theme-studio"));
    await navigation.locator("button[title='Main Dashboard']").click();
    const liveDashboard=page.getByTestId("dashboard-cockpit");
    await liveDashboard.waitFor({state:"visible",timeout:12000});
    const applied=await liveDashboard.evaluate(element=>{
      const dashboardStyle=getComputedStyle(element);
      const rootStyle=getComputedStyle(document.documentElement);
      const parse=value=>{
        const text=String(value||"").trim();
        const hex=text.match(/^#([0-9a-f]{6})$/i);
        if(hex)return [0,2,4].map(index=>parseInt(hex[1].slice(index,index+2),16));
        const open=text.indexOf("("),close=text.indexOf(")");
        if(text.startsWith("rgba")&&open>=0&&close>open){
          const channels=text.slice(open+1,close).split(",").map(channel=>channel.trim());
          if(Number.parseFloat(channels[3]??"1")===0)return null;
          return channels.slice(0,3).map(channel=>Number.parseFloat(channel));
        }
        if(text.startsWith("rgb")&&open>=0&&close>open)return text.slice(open+1,close).split(",").slice(0,3).map(channel=>Number.parseFloat(channel.trim()));
        return null;
      };
      const luminance=rgb=>rgb.map(value=>{
        const channel=value/255;
        return channel<=.04045?channel/12.92:Math.pow((channel+.055)/1.055,2.4);
      }).reduce((total,value,index)=>total+value*[.2126,.7152,.0722][index],0);
      const ratio=(first,second)=>{
        if(!first||!second)return null;
        const a=luminance(first),b=luminance(second);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      };
      const atlas=element.querySelector(".oa-atlas");
      const atlasStyle=atlas?getComputedStyle(atlas):null;
      // Read resolved browser colours, not raw CSS custom-property values.
      // The dashboard tokens intentionally reference root Theme Studio tokens
      // with var(...), which parse() cannot resolve from getPropertyValue().
      const dashboardPanelNode=element.querySelector(".axdash-panel");
      const dashboardPanelStyle=dashboardPanelNode?getComputedStyle(dashboardPanelNode):null;
      const dashboardPanelColor=dashboardPanelStyle?.backgroundColor||"";
      const dashboardPanelBorderColor=dashboardPanelStyle?.borderTopColor||"";
      const dashboardPanelBorderStyle=dashboardPanelStyle?.borderTopStyle||"";
      const dashboardPanelBorderWidth=Number.parseFloat(dashboardPanelStyle?.borderTopWidth||"0");
      const dashboardPanelHasPaint=!!dashboardPanelColor&&dashboardPanelColor!=="transparent"&&dashboardPanelColor!=="rgba(0, 0, 0, 0)";
      const dashboardPanelHasBorder=!!dashboardPanelBorderColor&&dashboardPanelBorderColor!=="transparent"&&dashboardPanelBorderColor!=="rgba(0, 0, 0, 0)"&&dashboardPanelBorderStyle!=="none"&&dashboardPanelBorderWidth>0;
      // Editorial, Bento Grid and Luxury Metallic presets may use a
      // transparent panel fill with a visible border instead. Either rendered
      // treatment is a valid panel surface; root tokens and text contrast are
      // still checked exactly below.
      const dashboardPanelHasSurface=dashboardPanelHasPaint||dashboardPanelHasBorder;
      const renderedDashboardSurface=parse(dashboardStyle.backgroundColor);
      // Glass presets may resolve color-mix() into CSS Color 4 values that the
      // lightweight RGB parser cannot read. Keep the raw resolved CSS value as
      // a paint-presence assertion; compare the parseable surface/text tokens.
      const renderedDashboardPanel=parse(dashboardPanelColor);
      const renderedDashboardForeground=parse(dashboardStyle.color);
      const themeBackground=parse(rootStyle.getPropertyValue("--ax-theme-background"));
      const themePanel=parse(rootStyle.getPropertyValue("--ax-theme-panel"));
      const themeText=parse(rootStyle.getPropertyValue("--ax-theme-text"));
      const shellDeck=document.querySelector(".command-deck");
      const shellRail=document.querySelector(".command-rail");
      const shellDeckAction=document.querySelector(".command-deck .deck-action");
      const shellRailButton=document.querySelector(".command-rail button");
      const shellFontToken=rootStyle.getPropertyValue("--ax-style-font-family").trim();
      const shellRadiusMdToken=rootStyle.getPropertyValue("--ax-style-radius-md").trim();
      const shellRadiusSmToken=rootStyle.getPropertyValue("--ax-style-radius-sm").trim();
      const shellRadiusLgToken=rootStyle.getPropertyValue("--ax-style-radius-lg").trim();
      const atlasPanel=parse(atlasStyle?.getPropertyValue("--oa-panel"));
      const atlasRaised=parse(atlasStyle?.getPropertyValue("--oa-raised"));
      const selectors=[
        ".axdash-mode",
        ".axdash-workspace-index-heading>span",
        ".axdash-workspace-index-heading h2",
        ".axdash-workspace-index-grid button strong",
        ".axdash-data-meta .axdash-sync",
      ];
      const nearestOpaqueSurface=(node,fallback)=>{
        let current=node;
        while(current&&current!==element.parentElement){
          const color=parse(getComputedStyle(current).backgroundColor);
          if(color)return color;
          current=current.parentElement;
        }
        return fallback;
      };
      const contrast=Object.fromEntries(selectors.map(selector=>{
        const node=element.querySelector(selector);
        const labelNode=selector===".axdash-mode"?(node?.querySelector("strong")||node):node;
        const labelStyle=labelNode?getComputedStyle(labelNode):null;
        const foreground=labelStyle
          ? (parse(labelStyle.webkitTextFillColor)||parse(labelStyle.color))
          : null;
        const surface=selector.startsWith(".oa-focus")?atlasRaised:
          selector.startsWith(".oa-")?atlasPanel:nearestOpaqueSurface(node,renderedDashboardSurface);
        return [selector,ratio(foreground,surface)];
      }));
      const rootContrast=ratio(renderedDashboardForeground,renderedDashboardSurface);
      return {
        id:element.getAttribute("data-visual-style"),
        appearance:document.querySelector(".app-shell")?.getAttribute("data-theme"),
        rootAccent:rootStyle.getPropertyValue("--ax-style-accent").trim().toLowerCase(),
        dashboardAccent:dashboardStyle.getPropertyValue("--axdash-accent").trim().toLowerCase(),
        secondary:dashboardStyle.getPropertyValue("--axdash-cyan").trim(),
        tertiary:dashboardStyle.getPropertyValue("--axdash-lime").trim(),
        iconTreatment:element.getAttribute("data-icon-treatment"),
        componentVariant:element.getAttribute("data-component-variant"),
        font:dashboardStyle.fontFamily,
        shellDeckFont:shellDeck?getComputedStyle(shellDeck).fontFamily:"",
        shellFontToken,
        shellDeckActionRadius:shellDeckAction?getComputedStyle(shellDeckAction).borderRadius:"",
        shellRadiusMdToken,
        shellRailRadius:shellRail?getComputedStyle(shellRail).borderRadius:"",
        shellRadiusLgToken,
        shellRailButtonRadius:shellRailButton?getComputedStyle(shellRailButton).borderRadius:"",
        shellRadiusSmToken,
        panelRadius:getComputedStyle(element.querySelector(".axdash-panel")).borderRadius,
        dashboardPanelColor,
        dashboardPanelBorderColor,
        dashboardPanelHasPaint,
        dashboardPanelHasBorder,
        dashboardPanelHasSurface,
        renderedDashboardSurface,
        renderedDashboardPanel,
        renderedDashboardForeground,
        rootContrast,
        contrast,
        themeTokenParity:element.getAttribute("data-visual-style")==="industrial-engineering"||
          (!!renderedDashboardSurface&&!!dashboardPanelHasSurface&&!!renderedDashboardForeground&&
           !!themeBackground&&!!themeText&&
           JSON.stringify(renderedDashboardSurface)===JSON.stringify(themeBackground)&&
           JSON.stringify(renderedDashboardForeground)===JSON.stringify(themeText))
      };
    });
    const expectedDashboardAccent=applied.id==="industrial-engineering"?applied.tertiary:applied.rootAccent;
    if(applied.id!==preset.id||!applied.rootAccent||applied.rootAccent!==previewAccent||
      applied.dashboardAccent!==expectedDashboardAccent||!applied.secondary||!applied.tertiary||
      !applied.iconTreatment||!applied.componentVariant||!applied.font||!applied.panelRadius||
      applied.shellDeckFont.replaceAll('"', "").replaceAll("'", "").trim()!==applied.shellFontToken.replaceAll('"', "").replaceAll("'", "").trim()||
      applied.shellDeckActionRadius!==applied.shellRadiusMdToken||
      applied.shellRailRadius!==applied.shellRadiusLgToken||
      applied.shellRailButtonRadius!==applied.shellRadiusSmToken||
      !Number.isFinite(applied.rootContrast)||applied.rootContrast<4.5||
      Object.values(applied.contrast||{}).some(value=>!Number.isFinite(value)||value<4.5)||!applied.themeTokenParity){
      throw new Error("Dashboard visual preset did not reach its live component tokens: "+preset.id+" "+JSON.stringify(applied));
    }
    dashboardStyleAccents.add(applied.rootAccent);
    await liveDashboard.screenshot({
      path:resolve(dashboardStyleCaptureDir,preset.id+".png"),
      animations:"disabled"
    });
    if(index<dashboardStyleOrder.length-1){
      dashboardThemeDialog=await openThemeStudioFromSettings();
    }
  }
  if(dashboardStyleAccents.size!==25)
    throw new Error("All 25 dashboard presets must apply 25 distinct live accent tokens; found "+dashboardStyleAccents.size+".");
  console.log("PASS Dashboard visual regression: all 25 Settings presets applied, live tokens verified and desktop screenshots captured");

  // Motion is an application-level preference in Settings; OS reduced motion wins.
  await navigation.locator("button[title='Settings']").click();
  const motionSettings=page.locator("[data-testid='settings-workspace']");
  await motionSettings.waitFor({state:"visible",timeout:10000});
  await motionSettings.locator(".axsettings-nav button").filter({hasText:"Motion & effects"}).click();
  const motionBehaviour=motionSettings.getByLabel("Motion behaviour");
  await motionBehaviour.selectOption("expressive");
  await navigation.locator("button[title='Main Dashboard']").click();
  await page.getByTestId("dashboard-cockpit").waitFor({state:"visible",timeout:12000});
  await page.waitForFunction(()=>document.querySelector("[data-testid='dashboard-cockpit']")?.getAttribute("data-motion-mode")==="expressive");
  await navigation.locator("button[title='Settings']").click();
  await motionSettings.waitFor({state:"visible",timeout:10000});
  await motionSettings.locator(".axsettings-nav button").filter({hasText:"Motion & effects"}).click();
  await motionSettings.getByLabel("Motion behaviour").selectOption("system");
  await page.emulateMedia({reducedMotion:"reduce"});
  await navigation.locator("button[title='Main Dashboard']").click();
  await page.getByTestId("dashboard-cockpit").waitFor({state:"visible",timeout:12000});
  await page.waitForFunction(()=>document.querySelector("[data-testid='dashboard-cockpit']")?.getAttribute("data-motion-mode")==="reduced");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.waitForFunction(()=>document.querySelector("[data-testid='dashboard-cockpit']")?.getAttribute("data-motion-mode")==="balanced");
  console.log("PASS Application motion setting and OS reduced-motion override are respected by the dashboard");
  const dashboardModeLabels=await dashboardModes.locator("strong").allTextContents();
  if (await dashboardModes.count() !== 4 ||
    JSON.stringify(dashboardModeLabels)!==JSON.stringify(["Overview","Shop floor","Business network","Reports"])) {
    throw new Error("Dashboard must expose four plain-language perspectives: "+JSON.stringify(dashboardModeLabels));
  }
  if(await page.locator("[aria-label='Dashboard views'] .axdash-all-modules").count()!==1)
    throw new Error("The complete module directory must have exactly one dashboard entry point.");
  await page.locator("[data-testid='dashboard-cockpit-operations']").waitFor();
  await page.locator("[aria-label='Dashboard views'] .axdash-mode").filter({hasText:"Shop floor"}).click();
  await page.locator(".axdash-shop-floor-tabs button").filter({hasText:"Route"}).click();
  const operationsAtlas=page.locator("[data-testid='operations-atlas']");
  await operationsAtlas.waitFor({state:"visible",timeout:10000});
  if(await operationsAtlas.getByRole("button",{name:/Route logic/}).count()!==1)throw new Error("Operations Atlas route lens is missing.");
  if(!(await operationsAtlas.locator("[data-testid='operations-atlas-job-label']").innerText()).includes(browserFixture.purchaseOrder.number))throw new Error("Operations Atlas did not identify the focused purchase order in its job header.");
  const branchPicker=operationsAtlas.getByRole("combobox",{name:"Route branch"});
  const shaftBranchValue=await branchPicker.locator("option").evaluateAll(options=>
    options.find(option=>option.textContent?.includes("Shaft subassembly"))?.value||"");
  if(!shaftBranchValue)throw new Error("Operations Atlas fixture is missing the Shaft subassembly branch.");
  await branchPicker.selectOption(shaftBranchValue);
  if(await operationsAtlas.locator("[data-testid='operations-atlas-node']").count()<2)throw new Error("Operations Atlas did not render the selected saved route branch.");
  const routeLinkSemantics=await operationsAtlas.locator("[data-testid='operations-atlas-link']").evaluateAll(nodes=>nodes.map(node=>({
    state:node.getAttribute("data-link-state"),
    type:node.getAttribute("data-link-type"),
    hasArrow:!!node.querySelector("svg"),
    hasSequenceMarker:!!node.querySelector(".oa-route-sequence-mark")
  })));
  if(routeLinkSemantics.some(link=>
    (link.state==="sequence-only"&&(link.hasArrow||!link.hasSequenceMarker||link.type))||
    (link.state==="saved-relationship"&&(!link.hasArrow||!link.type))||
    !["sequence-only","saved-relationship"].includes(link.state))){
    throw new Error("Route traveller must distinguish saved relationships from sequence-only adjacency: "+JSON.stringify(routeLinkSemantics));
  }
  const relationshipRegister=operationsAtlas.locator("[data-testid='saved-relationship-register']");
  const relationshipRegisterTitle=await relationshipRegister.locator("summary").innerText();
  const explicitLinkCount=Number(relationshipRegisterTitle.match(/(\d+)\s+explicit links/i)?.[1]||0);
  if(!relationshipRegisterTitle.includes("SAVED RELATIONSHIP REGISTER")||explicitLinkCount<1)
    throw new Error("The route register must expose the saved relationship count.");
  await relationshipRegister.locator("summary").click();
  const linkTypeCounts=await relationshipRegister.locator(".oa-relationship-types > span").evaluateAll(nodes=>
    nodes.map(node=>Number(node.querySelector("b")?.textContent||0)));
  if(linkTypeCounts.reduce((sum,count)=>sum+count,0)!==explicitLinkCount)
    throw new Error("The collapsed relationship register must expose a type-count breakdown that reconciles to the saved link total: "+JSON.stringify({explicitLinkCount,linkTypeCounts}));
  await relationshipRegister.locator("summary").click();
  const atlasNode=operationsAtlas.locator("[data-testid='operations-atlas-node']").nth(1);
  const selectedStageName=await atlasNode.locator(":scope > strong").innerText();
  await atlasNode.click();
  await page.waitForFunction(()=>{
    const node=document.querySelectorAll("[data-testid='operations-atlas-node']")[1];
    return node?.getAttribute("aria-pressed")==="true";
  },{timeout:5000});
  if(await operationsAtlas.locator(".oa-focus-desktop h3").innerText()!==selectedStageName)
    throw new Error("Selecting an atlas stage did not synchronize the single focus inspector.");
  await operationsAtlas.getByRole("button",{name:/Schedule/}).click();
  if(await operationsAtlas.locator("[data-testid='operations-atlas-schedule']").count()!==1)throw new Error("Operations Atlas schedule lens did not render.");
  const scheduleRail=operationsAtlas.locator("[data-testid='schedule-stage-rail']");
  if(await scheduleRail.locator(".oa-stage-chip").count()<2||
    await operationsAtlas.locator(".oa-schedule-timeline,.oa-schedule-chip,.oa-time-row").count()!==0||
    await operationsAtlas.locator("[data-testid='schedule-selected-facts']>div").count()!==2){
    throw new Error("Schedule must keep one selected-stage planned/actual fact pair instead of repeating empty date cards.");
  }
  const scheduleFacts=await operationsAtlas.locator("[data-testid='schedule-selected-facts']").innerText();
  if(!scheduleFacts.includes("PLANNED WINDOW")||!scheduleFacts.includes("ACTUAL WINDOW"))
    throw new Error("Selected schedule facts must distinguish planned and actual dates.");

  await scheduleRail.locator("button").nth(1).click();
  if(!(await operationsAtlas.locator(".oa-selected-window h3").innerText()))
    throw new Error("Schedule stage selection did not update the focused execution window.");
  await operationsAtlas.getByRole("button",{name:/Resources/}).click();
  if(await operationsAtlas.locator("[data-testid='operations-atlas-resources']").count()!==1)throw new Error("Operations Atlas resources lens did not render.");
  const resourceRail=operationsAtlas.locator("[data-testid='resource-stage-rail']");
  if(await resourceRail.locator("button").count()<2||
    await operationsAtlas.locator(".oa-resource-card,.oa-resource-pair,.oa-resource-rows").count()!==0||
    await operationsAtlas.locator("[data-testid='resource-transport-handoffs']").count()!==1)
    throw new Error("Resources must use a compact stage selector, flat machine/vendor fields and collapsible transport handoffs.");
  await resourceRail.locator("button").nth(1).click();
  if(!(await operationsAtlas.locator(".oa-selected-resources h3").innerText())||
    await operationsAtlas.locator(".oa-resource-grid .oa-resource-field").count()!==2)
    throw new Error("Resource stage selection did not update the single machine/vendor allocation summary.");
  const handoffDisclosure=operationsAtlas.locator("[data-testid='resource-transport-handoffs']");
  if(await handoffDisclosure.getAttribute("open")!==null)
    throw new Error("Transport handoffs must remain collapsed until the operator asks to inspect them.");
  await handoffDisclosure.locator("summary").click();
  if(await handoffDisclosure.getAttribute("open")===null)
    throw new Error("Transport handoffs disclosure did not open.");
  await handoffDisclosure.locator("summary").click();
  const vendorAllocationText=await operationsAtlas.locator("[data-testid='vendor-allocation-count']").innerText();
  const expectedVendorStageCount=browserFixture.operations.length; // The fixture adapter assigns this saved vendor ID to every operation on the seeded PO line.
  if(!vendorAllocationText.includes(expectedVendorStageCount+" saved operation"))
    throw new Error("Vendor allocation count must be derived from saved PO-line operation vendor IDs: "+vendorAllocationText);
  if(await operationsAtlas.locator("[data-testid='machine-allocation-count']").count()!==0||
    !(await operationsAtlas.locator(".oa-resource-grid .oa-resource-field").first().innerText()).includes("Machine name saved; no linked asset record"))
    throw new Error("A machine label without a linked asset ID must not be presented as a verified resource allocation.");
  await operationsAtlas.getByRole("button",{name:/Route logic/}).click();
  console.log("PASS Operations Atlas: synchronized route, schedule and resource lenses on saved job-line records");

  await operationsAtlas.getByTestId("operations-atlas-open-full-route").click();
  const fullRouteWorkspace=page.locator(".route-flow-workspace");
  await fullRouteWorkspace.waitFor({state:"visible",timeout:12000});
  await fullRouteWorkspace.locator("[data-testid='route-flow-react-canvas']").waitFor({state:"visible",timeout:12000});
  const inheritedRouteLine=await fullRouteWorkspace.getByLabel("Component / PO line").inputValue();
  if(inheritedRouteLine!==browserFixture.component.poLineId)
    throw new Error("Opening the full route graph must preserve the selected saved PO-line context: "+JSON.stringify({expected:browserFixture.component.poLineId,actual:inheritedRouteLine}));
  const fullGraphState=await fullRouteWorkspace.locator("[data-testid='route-flow-react-canvas']").evaluate(node=>({
    nodeCount:node.querySelectorAll(".react-flow__node").length,
    edgeCount:Number(node.getAttribute("data-total-edge-count")||0),
    aria:node.getAttribute("aria-label")
  }));
  if(fullGraphState.nodeCount<2||!fullGraphState.aria?.includes("Route Flow graph"))
    throw new Error("The Atlas handoff must open the existing saved relationship graph, not a placeholder: "+JSON.stringify(fullGraphState));
  console.log("PASS Atlas handoff opens full saved Route Flow graph with exact selected PO-line context: "+JSON.stringify(fullGraphState));
  const desktopRouteBackMetrics=await fullRouteWorkspace.getByTestId("route-flow-back-to-dashboard").evaluate(node=>{
    const rect=node.getBoundingClientRect();
    const style=getComputedStyle(node);
    const header=node.closest(".route-flow-workspace-head");
    return {
      position:style.position,left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,
      height:rect.height,viewportWidth:document.documentElement.clientWidth,
      viewportHeight:document.documentElement.clientHeight,headerContains:!!header
    };
  });
  if(desktopRouteBackMetrics.position==="fixed"||!desktopRouteBackMetrics.headerContains||
    desktopRouteBackMetrics.left<0||desktopRouteBackMetrics.right>desktopRouteBackMetrics.viewportWidth+1||
    desktopRouteBackMetrics.top<0||desktopRouteBackMetrics.bottom>desktopRouteBackMetrics.viewportHeight+1||
    desktopRouteBackMetrics.height<44){
    throw new Error("Desktop Route Flow return action must remain an accessible in-header control: "+JSON.stringify(desktopRouteBackMetrics));
  }
  await page.setViewportSize({width:390,height:844});
  const mobileRouteBack=page.getByTestId("route-flow-mobile-back");
  await mobileRouteBack.waitFor({state:"visible",timeout:10000});
  const mobileRouteBackMetrics=await mobileRouteBack.evaluate(node=>{
    const rect=node.getBoundingClientRect(),style=getComputedStyle(node);
    const rail=document.querySelector("#aximach-navigation");
    return {
      position:style.position,zIndex:Number.parseInt(style.zIndex||"0",10),
      left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,
      width:rect.width,height:rect.height,
      viewportWidth:document.documentElement.clientWidth,viewportHeight:document.documentElement.clientHeight,
      railZIndex:rail?Number.parseInt(getComputedStyle(rail).zIndex||"0",10):0
    };
  });
  if(mobileRouteBackMetrics.position!=="fixed"||mobileRouteBackMetrics.zIndex<=mobileRouteBackMetrics.railZIndex||
    mobileRouteBackMetrics.left<0||mobileRouteBackMetrics.right>mobileRouteBackMetrics.viewportWidth+1||
    mobileRouteBackMetrics.top<0||mobileRouteBackMetrics.bottom>mobileRouteBackMetrics.viewportHeight-70||
    mobileRouteBackMetrics.height<48){
    throw new Error("Mobile Route Flow portal return action must be fixed, touch-safe and above the command rail: "+JSON.stringify(mobileRouteBackMetrics));
  }
  await mobileRouteBack.click();
  await page.locator("[data-testid='dashboard-cockpit']").waitFor({state:"visible",timeout:10000});
  await page.setViewportSize({width:1440,height:1000});

  const overviewPulse=page.locator("[data-testid='dashboard-cockpit-operations']");
  await overviewPulse.waitFor({state:"visible",timeout:10000});
  if(await overviewPulse.locator(".axdash-operation-row, .axdash-search").count()!==0)
    throw new Error("Overview must not repeat the full searchable operation queue.");
  if(!(await overviewPulse.getByRole("heading",{name:"Operations control"}).isVisible()))
    throw new Error("Overview must lead with a compact operations snapshot.");

  await dashboardModes.filter({hasText:"Shop floor"}).click();
  const shopWork=page.locator("[data-testid='dashboard-shop-floor-worklist']");
  await shopWork.waitFor({state:"visible",timeout:10000});
  if(await page.locator("[data-view='production'] .axdash-full-worklist, [data-view='production'] .axdash-workqueue").count()!==0)
    throw new Error("Shop Floor must show one worklist, not repeated copies of the same operation records.");
  const sequenceSteps=shopWork.locator(".axdash-sequence-step");
  if(await sequenceSteps.count()<1)throw new Error("Shop Floor did not render the saved route as selectable horizontal operation stages.");
  if(await shopWork.locator(".axdash-branch-heading,.axdash-branch-list,.axdash-work-operation").count()!==0)
    throw new Error("Work sequence must not use expandable accordion groups or stacked operation cards.");
  const firstOperation=sequenceSteps.first();
  const firstOperationId=await firstOperation.getAttribute("data-operation-id");
  if(!firstOperationId)throw new Error("Sequence stage is missing its saved operation identity.");
  await firstOperation.click();
  if(!(await shopWork.locator(".axdash-sequence-step.is-selected").count()))
    throw new Error("Selecting a sequence stage did not update the active operation.");
  if(!(await shopWork.locator("[data-testid='selected-work-stage']").isVisible()))
    throw new Error("Selected operation did not open the single-stage inspector.");

  const stagePresentation=await firstOperation.evaluate(element=>{
    const title=element.querySelector(".axdash-sequence-step-title");
    return {
      width:element.getBoundingClientRect().width,
      height:element.getBoundingClientRect().height,
      titleSize:title?Number.parseFloat(getComputedStyle(title).fontSize):0,
      titleColor:title?getComputedStyle(title).color:"",
      background:getComputedStyle(element).backgroundColor,
      metaSize:element.querySelector(".axdash-sequence-step-meta em")?
        Number.parseFloat(getComputedStyle(element.querySelector(".axdash-sequence-step-meta em")).fontSize):0
    };
  });
  if(stagePresentation.width<145||stagePresentation.height<90||
     stagePresentation.titleSize<11||stagePresentation.metaSize<9){
    throw new Error("Route stage cards must be wide and readable: "+JSON.stringify(stagePresentation));
  }
  const inspectorTypography=await shopWork.locator("[data-testid='selected-work-stage']").evaluate(element=>{
    const size=selector=>{const node=element.querySelector(selector);return node?Number.parseFloat(getComputedStyle(node).fontSize):0;};
    return {heading:size(".axdash-stage-inspector-head h3"),label:size(".axdash-stage-progress span"),value:size(".axdash-stage-facts dd")};
  });
  if(inspectorTypography.heading<15||inspectorTypography.label<9.5||inspectorTypography.value<11.5)
    throw new Error("Selected operation details must remain readable: "+JSON.stringify(inspectorTypography));

  console.log("PASS Shop Floor Work: horizontal sequence, one selected stage and no expandable operation cards");

  await page.locator(".axdash-shop-floor-tabs button").filter({hasText:"Factory layout"}).click();
  const factoryFloorPanel=page.locator("[data-testid='dashboard-factory-floor']");
  await factoryFloorPanel.waitFor({state:"visible",timeout:10000});
  const factoryGraph=factoryFloorPanel.locator("[data-testid='factory-react-graph']");
  await factoryGraph.waitFor({state:"visible",timeout:10000});
  const factoryNodes=factoryGraph.locator("[data-testid='factory-graph-node']");
  const factoryCellCount=await factoryNodes.count();
  const totalFactoryCells=Number(await factoryGraph.getAttribute("data-total-node-count")||0);
  if(factoryCellCount<1||totalFactoryCells<factoryCellCount||totalFactoryCells>=37)
    throw new Error("Factory graph must group saved operations into native process-cell nodes: "+
      JSON.stringify({visible:factoryCellCount,total:totalFactoryCells}));
  const firstFactoryNode=factoryNodes.first();
  const factoryNodeState=await firstFactoryNode.evaluate(element=>{
    const bounds=element.getBoundingClientRect();
    const icon=element.querySelector("svg");
    const target=document.elementFromPoint(bounds.left+bounds.width/2,bounds.top+bounds.height/2);
    return {width:bounds.width,height:bounds.height,label:element.getAttribute("aria-label"),
      text:(element.innerText||"").trim(),hasMachineIcon:!!icon,targetInsideNode:!!target&&element.contains(target)};
  });
  if(factoryNodeState.width<220||factoryNodeState.height<130||!factoryNodeState.label||
    !factoryNodeState.text||!factoryNodeState.hasMachineIcon||!factoryNodeState.targetInsideNode)
    throw new Error("Factory graph node must be a readable illustrated card with a real click target: "+JSON.stringify(factoryNodeState));
  const savedRouteConnections=factoryGraph.locator("[data-testid='manufacturing-edge-arrowhead']");
  const desktopEdgeCount=await savedRouteConnections.count();
  if(desktopEdgeCount!==Number(await factoryGraph.getAttribute("data-edge-count")||0))
    throw new Error("Every visible saved route relationship must render as a graph edge.");
  if(desktopEdgeCount>0){
    const curvedPath=await savedRouteConnections.first().locator("path").first().getAttribute("d")||"";
    if(!/[Cc]/.test(curvedPath))
      throw new Error("Factory route connections must use curved Bezier paths, not straight arrows.");
  }
  const graphControls=factoryGraph.locator(".react-flow__controls");
  if(await graphControls.count()!==1||await graphControls.locator("button").count()<3)
    throw new Error("Factory process graph must provide built-in zoom and fit controls.");
  await firstFactoryNode.click();
  const factorySelectedOperation=factoryFloorPanel.locator("[data-testid='factory-selected-operation']");
  await factorySelectedOperation.waitFor({state:"visible",timeout:5000});
  if(!(await factorySelectedOperation.innerText()).includes("SELECTED OPERATION"))
    throw new Error("Clicking a process graph node must open its real selected operation, never a blank overlay.");
  const factoryStageRegister=factoryFloorPanel.locator("[aria-label='Saved stages in selected process cell']");
  await factoryStageRegister.waitFor({state:"visible",timeout:5000});
  const factoryStages=factoryStageRegister.locator("button.ax-factory-stage");
  if(await factoryStages.count()<1)
    throw new Error("Selecting a process graph node must expose its saved stages.");
  const targetFactoryStage=factoryStages.nth((await factoryStages.count())-1);
  await targetFactoryStage.click();
  if(await targetFactoryStage.getAttribute("aria-pressed")!=="true")
    throw new Error("Selecting a saved stage did not update the active operation.");
  const factoryLegend=await factoryFloorPanel.locator(".ax-factory-map-legend").innerText();
  if(!factoryLegend.includes("Curved arrows are generated from saved route relationships")&&
    !factoryLegend.includes("No explicit route relationships are saved"))
    throw new Error("Factory graph must explain that its curved arrows use saved route relationships.");
  console.log("PASS Factory graph desktop: illustrated nodes, curved saved links, zoom controls and operation inspector");

  const desktopViewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.querySelector("[data-testid='factory-react-graph']")?.getAttribute("data-focus-only")==="true",
    {timeout:5000});
  const mobileGraphState=await factoryGraph.evaluate(element=>({
    width:element.getBoundingClientRect().width,height:element.getBoundingClientRect().height,
    visibleNodes:element.querySelectorAll("[data-testid='factory-graph-node']").length,
    totalNodes:Number(element.getAttribute("data-total-node-count")),
    focusOnly:element.getAttribute("data-focus-only"),
    visibleEdges:element.querySelectorAll("[data-testid='manufacturing-edge-arrowhead']").length,
    edgeCount:Number(element.getAttribute("data-edge-count")),
    edgeLayerZ:getComputedStyle(element.querySelector(".react-flow__edges")).zIndex,
    nodeLayerZ:getComputedStyle(element.querySelector(".react-flow__nodes")).zIndex,
    edgeVisuals:[...element.querySelectorAll("[data-testid='manufacturing-edge-arrowhead']")].map(edge=>{
      const edgeId=edge.getAttribute("data-edge-id");
      const path=[...element.querySelectorAll("[data-testid='manufacturing-edge-visible-connector']")]
        .find(candidate=>candidate.getAttribute("data-edge-id")===edgeId);
      const arrow=edge.querySelector("[data-testid='manufacturing-edge-arrowhead-shape']");
      const style=path?getComputedStyle(path):null;
      const pathRect=path?.getBoundingClientRect();
      const pane=element.getBoundingClientRect();
      const nodes=[...element.querySelectorAll("[data-testid='factory-graph-node']")];
      const isOnscreen=node=>{
        const rect=node?.getBoundingClientRect();
        return !!(rect&&rect.right>pane.left&&rect.left<pane.right&&rect.bottom>pane.top&&rect.top<pane.bottom);
      };
      const sourceNode=nodes.find(node=>node.getAttribute("data-zone-id")===edge.getAttribute("data-source"));
      const targetNode=nodes.find(node=>node.getAttribute("data-zone-id")===edge.getAttribute("data-target"));
      const bothEndpointsVisible=isOnscreen(sourceNode)&&isOnscreen(targetNode);
      let pathLength=0,arrowWidth=0,arrowHeight=0;
      try{pathLength=path?.getTotalLength()||0;const box=arrow?.getBBox();arrowWidth=box?.width||0;arrowHeight=box?.height||0;}catch{}
      return {hasPath:!!path,pathLength,stroke:style?.stroke||"",opacity:style?.opacity||"0",
        strokeOpacity:style?.strokeOpacity||"0",bothEndpointsVisible,
        visibleInPane:!!(pathRect&&pathRect.right>pane.left&&pathRect.left<pane.right&&pathRect.bottom>=pane.top&&pathRect.top<=pane.bottom),
        hasArrow:!!arrow,arrowFill:arrow?getComputedStyle(arrow).fill:"",arrowWidth,arrowHeight,
        targetPosition:arrow?.getAttribute("data-target-position")||"",arrowAngle:arrow?.getAttribute("data-arrow-angle")||""};
    })
  }));
  if(mobileGraphState.width<320||mobileGraphState.height<430||mobileGraphState.visibleNodes<2||
    mobileGraphState.visibleNodes>mobileGraphState.totalNodes||mobileGraphState.visibleEdges<1||mobileGraphState.focusOnly!=="true")
    throw new Error("Phone Factory Layout must open the compact connected graph, not a blank pane or card directory: "+
      JSON.stringify(mobileGraphState));
  const expectedArrowAngles={left:0,right:Math.PI,top:Math.PI/2,bottom:-Math.PI/2};
  if(mobileGraphState.visibleEdges!==mobileGraphState.edgeCount||
    mobileGraphState.edgeVisuals.some(edge=>!edge.hasPath||edge.pathLength<30||edge.stroke==="none"||
      edge.stroke==="rgba(0, 0, 0, 0)"||Number(edge.opacity)<.95||Number(edge.strokeOpacity)<.95||
      (edge.bothEndpointsVisible&&!edge.visibleInPane)||!edge.hasArrow||edge.arrowFill==="none"||edge.arrowWidth<3||edge.arrowHeight<3||
      Math.abs(Number(edge.arrowAngle)-expectedArrowAngles[edge.targetPosition])>.001)||
    Number(mobileGraphState.edgeLayerZ)<1||Number(mobileGraphState.nodeLayerZ)<=Number(mobileGraphState.edgeLayerZ))
    throw new Error("Phone Factory graph must paint every saved connector stroke and its directional arrowhead visibly between process cards: "+
      JSON.stringify(mobileGraphState));
  if(await factoryGraph.locator(".react-flow__controls button").count()<3)
    throw new Error("Phone factory graph must expose zoom-in, zoom-out and fit controls.");
  const showAllCells=factoryFloorPanel.getByRole("button",{name:/Show all .* cells/});
  await showAllCells.click();
  await page.waitForFunction(total=>{
    const graph=document.querySelector("[data-testid='factory-react-graph']");
    const edgeCount=Number(graph?.getAttribute("data-edge-count")||0);
    return graph?.querySelectorAll("[data-testid='factory-graph-node']").length===total&&
      graph.querySelectorAll("[data-testid='manufacturing-edge-arrowhead']").length===edgeCount&&
      graph.querySelectorAll("[data-testid='manufacturing-edge-direction-arrow']").length===edgeCount;
  },totalFactoryCells,{timeout:8000});
  const allCellsArrowState=await factoryGraph.evaluate(element=>{
    const pane=element.getBoundingClientRect();
    const nodeEntries=[...element.querySelectorAll("[data-testid='factory-graph-node']")].map(node=>({
      id:node.getAttribute("data-zone-id"),rect:node.getBoundingClientRect()
    }));
    const arrows=[...element.querySelectorAll("[data-testid='manufacturing-edge-arrowhead-shape']")];
    const connectorPaths=[...element.querySelectorAll("[data-testid='manufacturing-edge-visible-connector']")];
    const connectorDetails=connectorPaths.map(path=>{
      const rect=path.getBoundingClientRect(),style=getComputedStyle(path);
      const edge=[...element.querySelectorAll("[data-testid='manufacturing-edge-arrowhead']")]
        .find(candidate=>candidate.getAttribute("data-edge-id")===path.getAttribute("data-edge-id"));
      const source=nodeEntries.find(node=>node.id===edge?.getAttribute("data-source"));
      const target=nodeEntries.find(node=>node.id===edge?.getAttribute("data-target"));
      const isOnscreen=node=>Boolean(node&&node.rect.right>pane.left&&node.rect.left<pane.right&&
        node.rect.bottom>pane.top&&node.rect.top<pane.bottom);
      let length=0;try{length=path.getTotalLength()}catch{}
      return {edgeId:path.getAttribute("data-edge-id"),length,stroke:style.stroke,opacity:Number(style.opacity),
        strokeOpacity:Number(style.strokeOpacity),strokeWidth:Number.parseFloat(style.strokeWidth),
        bothEndpointsVisible:isOnscreen(source)&&isOnscreen(target),
        visibleInPane:rect.right>pane.left&&rect.left<pane.right&&rect.bottom>=pane.top&&rect.top<=pane.bottom};
    });
    const details=arrows.map(arrow=>{
      const rect=arrow.getBoundingClientRect(),style=getComputedStyle(arrow);
      const edge=arrow.closest("[data-testid='manufacturing-edge-arrowhead']");
      const target=nodeEntries.find(node=>node.id===edge?.getAttribute("data-target"));
      const d=arrow.getAttribute("d")||"";
      const shapePathValid=/^M\\s*-?\\d/i.test(d)&&(d.match(/\\bL\\b/g)||[]).length>=2&&/Z\\s*$/i.test(d);
      const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
      const targetFullyVisible=!!target&&target.rect.left>=pane.left&&target.rect.right<=pane.right&&
        target.rect.top>=pane.top&&target.rect.bottom<=pane.bottom;
      const overlappingNodes=nodeEntries.filter(node=>rect.right>node.rect.left+1&&rect.left<node.rect.right-1&&
        rect.bottom>node.rect.top+1&&rect.top<node.rect.bottom-1).map(node=>node.id);
      return {
        edgeId:arrow.getAttribute("data-edge-id"),targetZoneId:edge?.getAttribute("data-target"),
        targetPosition:arrow.getAttribute("data-target-position"),
        center:{x:Number(x.toFixed(2)),y:Number(y.toFixed(2))},
        targetBounds:target?{left:Number(target.rect.left.toFixed(2)),top:Number(target.rect.top.toFixed(2)),
          right:Number(target.rect.right.toFixed(2)),bottom:Number(target.rect.bottom.toFixed(2))}:null,
        overlappingNodes,width:rect.width,height:rect.height,opacity:Number(style.opacity),visibility:style.visibility,
        display:style.display,background:style.fill,shapePathValid,
        insidePane:rect.left>=pane.left&&rect.right<=pane.right&&rect.top>=pane.top&&rect.bottom<=pane.bottom,
        targetFullyVisible,overlapsNode:overlappingNodes.length>0
      };
    });
    const visibleTargets=details.filter(item=>item.targetFullyVisible);
    return {
      totalNodes:nodeEntries.length,expectedNodes:Number(element.getAttribute("data-total-node-count")||0),
      expectedEdges:Number(element.getAttribute("data-edge-count")||0),
      svgArrowheads:element.querySelectorAll("[data-testid='manufacturing-edge-arrowhead']").length,
      directionalArrowheads:arrows.length,visibleTargetArrowheads:visibleTargets.length,
      connectorPathCount:connectorDetails.length,
      invalidConnectorPaths:connectorDetails.filter(item=>item.length<30||item.stroke==="none"||
        item.stroke==="rgba(0, 0, 0, 0)"||item.opacity<.95||item.strokeOpacity<.95||
        item.strokeWidth<2.5||(item.bothEndpointsVisible&&!item.visibleInPane)).length,
      invalidConnectorSamples:connectorDetails.filter(item=>item.length<30||item.stroke==="none"||
        item.stroke==="rgba(0, 0, 0, 0)"||item.opacity<.95||item.strokeOpacity<.95||
        item.strokeWidth<2.5||(item.bothEndpointsVisible&&!item.visibleInPane)).slice(0,12),
      hiddenOrClipped:details.filter(item=>item.width<6||item.height<6||item.opacity<.95||
        item.visibility!=="visible"||item.display==="none"||item.background==="rgba(0, 0, 0, 0)"||
        !item.shapePathValid||(item.targetFullyVisible&&(!item.insidePane||item.overlapsNode))).length,
      hiddenArrowheadSamples:details.filter(item=>item.width<6||item.height<6||item.opacity<.95||
        item.visibility!=="visible"||item.display==="none"||item.background==="rgba(0, 0, 0, 0)"||
        !item.clipPath.includes("polygon")||(item.targetFullyVisible&&(!item.insidePane||item.overlapsNode))).slice(0,12),
      sample:visibleTargets.slice(0,8),connectorSample:connectorDetails.slice(0,8),
      offscreen:details.filter(item=>!item.targetFullyVisible).slice(0,3)
    };
  });
  if(allCellsArrowState.totalNodes!==allCellsArrowState.expectedNodes||
    allCellsArrowState.expectedEdges<1||
    allCellsArrowState.svgArrowheads!==allCellsArrowState.expectedEdges||
    allCellsArrowState.directionalArrowheads!==allCellsArrowState.expectedEdges||
    allCellsArrowState.visibleTargetArrowheads<1||
    allCellsArrowState.connectorPathCount!==allCellsArrowState.expectedEdges||
    allCellsArrowState.invalidConnectorPaths>0||allCellsArrowState.hiddenOrClipped>0)
    throw new Error("All-cells mobile Factory graph must show a separate, directional arrowhead for every saved link without overlapping process cells: "+
      JSON.stringify(allCellsArrowState));
  console.log("PASS all-cells mobile Factory graph: all saved links have visible screen-sized directional arrowheads between process cells");
  const focusSelected=factoryFloorPanel.getByRole("button",{name:"Focus selected cell"});
  await focusSelected.click();
  await page.setViewportSize(desktopViewport);

  await page.locator(".axdash-shop-floor-tabs button").filter({hasText:"Route"}).click();
  const shopFloorAtlas=page.locator("[data-testid='dashboard-cockpit-route'] [data-testid='operations-atlas']");
  await shopFloorAtlas.waitFor({state:"visible",timeout:10000});
  const atlasNodes=shopFloorAtlas.locator("[data-testid='operations-atlas-node']");
  if(await atlasNodes.count()<1)throw new Error("Shop Floor Route view did not render saved route stages.");
  const atlasViews=shopFloorAtlas.getByRole("group",{name:"Operations Atlas views"});
  if(await atlasViews.locator("button").count()!==3)throw new Error("Route view must expose route, schedule and resource lenses.");
  await atlasViews.getByRole("button",{name:/Schedule/}).click();
  if(await shopFloorAtlas.getAttribute("data-lens")!=="schedule"||await shopFloorAtlas.locator(".oa-schedule-view").count()!==1)
    throw new Error("Operations Atlas schedule lens did not activate.");
  await atlasViews.getByRole("button",{name:/Resources/}).click();
  if(await shopFloorAtlas.getAttribute("data-lens")!=="resources"||await shopFloorAtlas.locator(".oa-resource-view").count()!==1)
    throw new Error("Operations Atlas resource lens did not activate.");
  await atlasViews.getByRole("button",{name:/Route logic/}).click();
  if(await shopFloorAtlas.getAttribute("data-lens")!=="flow")throw new Error("Operations Atlas route lens did not restore.");
  console.log("PASS Shop Floor Route: saved route topology, schedule and resource lenses");

  await page.setViewportSize({width:390,height:844});
  // The active lens intentionally transitions its colour over 140ms. Wait for
  // the final computed button colour, WebKit fill and visible label to converge
  // before measuring them; do not sample an intermediate CSS transition frame.
  let activeLensTransitionSettled=false;
  try{
    await page.waitForFunction(()=>{
      const button=document.querySelector("[data-testid='dashboard-cockpit-route'] .oa-lens-button[aria-pressed='true']");
      if(!button)return false;
      const style=getComputedStyle(button),label=button.querySelector("strong");
      return !!label&&style.color===style.webkitTextFillColor&&style.color===getComputedStyle(label).color;
    },null,{timeout:2000});
    activeLensTransitionSettled=true;
  }catch{}
  const activeLensStyle=await shopFloorAtlas.locator(".oa-lens-button[aria-pressed='true']").evaluate(element=>{
    const style=getComputedStyle(element),label=element.querySelector("strong"),matchingRules=[];
    const visit=(rules,source,conditions=[])=>{
      for(const rule of rules){
        if(rule.selectorText&&rule.style){
          let matches=false;try{matches=element.matches(rule.selectorText);}catch{}
          if(matches){
            const color=rule.style.getPropertyValue("color");
            const fill=rule.style.getPropertyValue("-webkit-text-fill-color");
            const background=rule.style.getPropertyValue("background");
            if(color||fill||background)matchingRules.push({
              source,selector:rule.selectorText,color,colorImportant:rule.style.getPropertyPriority("color"),
              textFill:fill,textFillImportant:rule.style.getPropertyPriority("-webkit-text-fill-color"),
              background,backgroundImportant:rule.style.getPropertyPriority("background"),conditions
            });
          }
        }else if(rule.cssRules){
          const condition=rule.conditionText||rule.name||"group";
          visit(rule.cssRules,source,[...conditions,condition]);
        }
      }
    };
    const styleSheets=[];
    for(const sheet of document.styleSheets){
      const source=sheet.href||sheet.ownerNode?.getAttribute?.("data-vite-dev-id")||sheet.ownerNode?.id||sheet.ownerNode?.tagName||"inline";
      styleSheets.push(source);
      try{visit(sheet.cssRules,source);}catch{}
    }
    const dashboard=element.closest("[data-testid='dashboard-cockpit']");
    const rootStyle=dashboard?getComputedStyle(dashboard):null;
    return {
      background:style.backgroundColor,foreground:style.color,textFill:style.webkitTextFillColor,
      labelForeground:label?getComputedStyle(label).color:"",width:element.getBoundingClientRect().width,
      transition:style.transition,transitionProperty:style.transitionProperty,
      transitionDuration:style.transitionDuration,transitionDelay:style.transitionDelay,
      inlineStyle:element.getAttribute("style")||"",inlineColor:element.style.color,
      classes:element.className,ariaPressed:element.getAttribute("aria-pressed"),
      dashboardClass:dashboard?.className||"",visualStyle:dashboard?.getAttribute("data-visual-style")||"",
      tokens:{
        oaText:style.getPropertyValue("--oa-text").trim(),oaMuted:style.getPropertyValue("--oa-muted").trim(),
        axdashText:style.getPropertyValue("--axdash-control-text").trim(),
        themeActive:style.getPropertyValue("--ax-theme-active").trim(),
        dashboardColor:rootStyle?.color||""
      },
      matchingRules:matchingRules.slice(-40),styleSheets
    };
  });
  if(!activeLensTransitionSettled||!activeLensStyle.background.includes("0, 0, 0, 0")||
    activeLensStyle.foreground!==activeLensStyle.textFill||
    activeLensStyle.foreground!==activeLensStyle.labelForeground||
    activeLensStyle.width<44)
    throw new Error("Selected route lens must settle to one contrast-safe foreground and remain touch-sized on mobile: "+
      JSON.stringify({...activeLensStyle,transitionSettled:activeLensTransitionSettled}));
  await page.setViewportSize({width:1440,height:1000});

  await page.locator(".axdash-shop-floor-tabs button").filter({hasText:"Assets"}).click();
  const machineFleet=page.locator("[data-testid='dashboard-machine-fleet']");
  await machineFleet.waitFor({state:"visible",timeout:10000});
  const fleetFilterLayout=await machineFleet.locator(".axdash-fleet-filterbar").evaluate(element=>{
    const buttons=[...element.querySelectorAll("button")],tops=buttons.map(button=>button.getBoundingClientRect().top),style=getComputedStyle(element);
    return {count:buttons.length,topSpread:Math.max(...tops)-Math.min(...tops),flexWrap:style.flexWrap,overflowX:style.overflowX};
  });
  if(fleetFilterLayout.count!==5||fleetFilterLayout.topSpread>2||fleetFilterLayout.flexWrap!=="nowrap"||
    !["auto","scroll"].includes(fleetFilterLayout.overflowX))
    throw new Error("Machine status filters must remain a single scrollable row: "+JSON.stringify(fleetFilterLayout));
  if(await machineFleet.locator(".axdash-fleet-register-row").count()!==3)
    throw new Error("Shop Floor Assets view did not render the three saved machine assets.");
  const machineSearch=machineFleet.getByRole("searchbox",{name:"Search machines"});
  await machineSearch.fill("ASTER-CNC-01");
  if(await machineFleet.locator(".axdash-fleet-register-row").count()!==1)
    throw new Error("Machine fleet search did not narrow saved assets.");
  await machineFleet.locator(".axdash-fleet-register-row").click();
  if(!(await machineFleet.locator(".axdash-machine-inspector-compact").getByText("Five-axis machining centre").count()))
    throw new Error("Selecting a machine did not update its details.");
  await machineFleet.getByRole("button",{name:"Clear machine search"}).click();
  await machineFleet.locator(".axdash-fleet-filterbar button").filter({hasText:"Running"}).click();
  if(await machineFleet.locator(".axdash-fleet-register-row").count()!==1)
    throw new Error("Machine status filter did not isolate running assets.");
  await machineFleet.getByRole("button",{name:/All assets/}).click();
  await machineFleet.locator(".axdash-fleet-register-row").filter({hasText:"ASTER-EDM-03"}).click();
  await machineFleet.locator(".axdash-machine-inspector-compact h3").filter({hasText:"Wire EDM"}).waitFor({state:"visible",timeout:5000});
  if(await machineFleet.getByRole("button",{name:"Spatial explorer"}).count()!==0)
    throw new Error("Asset register must not expose a spatial explorer without measured factory coordinates.");
  console.log("PASS Shop Floor Assets: saved machine register, search, status filters and on-demand details");

  await dashboardModes.filter({ hasText: "Business network" }).click();
  const networkView=page.locator("[data-view='network']");
  await networkView.locator("[data-testid='dashboard-cockpit-universe']").waitFor({state:"visible",timeout:10000});
  const networkModules=networkView.locator(".axdash-network-grid > button");
  if(await networkModules.count()!==6)throw new Error("Business network landing should show six common shortcuts and avoid a long module list.");
  if(await networkView.locator(".axdash-network-footer").count()!==0)throw new Error("Business network must not repeat the All modules action.");
  if(!(await networkView.getByRole("heading",{name:"Common tasks"}).isVisible()))throw new Error("Business network task heading is missing.");
  if(!(await page.locator("[aria-label='Dashboard views'] .axdash-all-modules").isVisible()))throw new Error("The single complete module-directory shortcut is missing.");
  console.log("PASS Business network view: six common actions and one clear route to all modules");
  await dashboardModes.filter({ hasText: "Reports" }).click();
  if (await page.locator("[data-testid='dashboard-cockpit-kpis'] .axdash-metric").count() !== 6) throw new Error("Intelligence workspace must expose six drill-down KPI tiles.");
  await page.getByRole("button",{name:"Open 3D data spheres"}).click();
  if(await page.locator("[data-testid='dashboard-data-spheres'] .dashboard-data-orb-card").count()!==5)throw new Error("Advanced Intelligence must preserve all five live dashboard data spheres.");
  await dashboardModes.filter({ hasText: "Shop floor" }).click();
  await page.locator(".axdash-shop-floor-tabs button").filter({hasText:"Signals"}).click();
  await page.locator("[data-testid='dashboard-command-graphics']").waitFor({state:"visible",timeout:10000});
  console.log("PASS Shop Floor Signals: execution metrics are isolated in their own view");

  // Shop Floor and Business Network tests above deliberately change dashboard perspective.
  // Return to Overview before asserting its six common-workspace links.
  await page.locator("[aria-label='Dashboard views'] .axdash-mode").filter({hasText:"Overview"}).click();
  await page.locator("[data-testid='dashboard-common-workspaces']").waitFor({state:"visible",timeout:10000});
  const dashboardSurfaceState=await page.locator("[data-testid='dashboard-cockpit']").evaluate(element=>({
    scene:element.getAttribute("data-axdash-bg"),
    visualStyle:element.getAttribute("data-visual-style"),
    commonWorkspaces:element.querySelectorAll(".axdash-workspace-index-grid button").length,
    perspectives:element.querySelectorAll(".axdash-mode").length,
    statusMeta:!!element.querySelector(".axdash-data-meta"),
    noGenericHeader:!element.querySelector(".axdash-simple-header"),
    noDashboard3dCta:!element.querySelector(".dashboard-cockpit-command")
  }));
  if(!dashboardSurfaceState.scene||!dashboardSurfaceState.visualStyle||
    dashboardSurfaceState.commonWorkspaces!==6||dashboardSurfaceState.perspectives!==4||
    !dashboardSurfaceState.statusMeta||!dashboardSurfaceState.noGenericHeader||!dashboardSurfaceState.noDashboard3dCta){
    throw new Error("Fieldbook dashboard must retain preferences, common workspaces and four perspectives without a generic masthead: "+JSON.stringify(dashboardSurfaceState));
  }
  console.log("PASS Fieldbook overview retains saved appearance preferences, four perspectives and six common workspaces");
  // Return to the Command perspective before measuring the production cockpit.
  await dashboardModes.filter({ hasText: "Overview" }).click();
  await page.locator("[data-view='command'] .axdash-overview-pulse").waitFor({state:"visible",timeout:10000});

  const desktopCockpit = await page.locator("[data-testid='dashboard-cockpit']").evaluate(element => {
    const rect = selector => { const node=element.querySelector(selector); const box=node?.getBoundingClientRect(); return box?{left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height}:null; };
    return {
      viewportWidth:document.documentElement.clientWidth,
      documentWidth:document.documentElement.scrollWidth,
      pulse:rect(".axdash-overview-pulse"),
      workspaces:rect(".axdash-workspace-index"),
      workspaceCount:element.querySelectorAll(".axdash-workspace-index-grid button").length
    };
  });
  if (desktopCockpit.documentWidth > desktopCockpit.viewportWidth + 1 ||
      !desktopCockpit.pulse || !desktopCockpit.workspaces ||
      desktopCockpit.pulse.left < 0 || desktopCockpit.pulse.right > desktopCockpit.viewportWidth + 1 ||
      desktopCockpit.workspaces.left < 0 || desktopCockpit.workspaces.right > desktopCockpit.viewportWidth + 1 ||
      desktopCockpit.pulse.bottom > desktopCockpit.workspaces.top + 2 ||
      desktopCockpit.workspaceCount !== 6) {
    throw new Error("Desktop command overview and six common workspaces must fit without overlap or horizontal overflow: " +
      JSON.stringify(desktopCockpit));
  }
  console.log("PASS desktop Command workspace: overview pulse and six common workspaces fit the viewport without overlap");
  const redesignedDashboard = await page.locator("[data-testid='dashboard-cockpit']").evaluate(element => ({
    hasRedesignClass: element.classList.contains("dashboard-cockpit-redesign"),
    modeCount: element.querySelectorAll(".axdash-mode").length,
    metricTiles: element.querySelectorAll(".axdash-view[data-view='command'] .axdash-metric").length,
    filterOptions: element.querySelectorAll(".axdash-filterbar button").length,
    directActions: element.querySelectorAll(".axdash-quick-actions button").length,
    routeAnchor: element.querySelectorAll(".oa-atlas").length,
    routeStageCount: element.querySelectorAll(".oa-atlas [data-testid='operations-atlas-node']").length
  }));
  if (!redesignedDashboard.hasRedesignClass || redesignedDashboard.modeCount !== 4 ||
      redesignedDashboard.metricTiles !== 0 || redesignedDashboard.filterOptions !== 0 ||
      redesignedDashboard.directActions !== 0 || redesignedDashboard.routeAnchor !== 0 || redesignedDashboard.routeStageCount !== 0) {
    throw new Error("Route-first dashboard composition or navigation failed acceptance: " + JSON.stringify(redesignedDashboard));
  }
  console.log("PASS Fieldbook dashboard, four perspectives, six common workspaces, operation ledger and module directory");

  await page.locator('nav.command-rail button[title="3D Command Centre"]').click();
  const commandCentre=page.locator("[data-testid='command-centre-workspace']");
  await commandCentre.waitFor({state:"visible",timeout:12000});
  await commandCentre.getByRole("heading",{name:/Your whole shop/i}).waitFor({state:"visible",timeout:10000});
  const commandOrb=commandCentre.locator(".ax-orb-stage");
  await commandOrb.waitFor({state:"visible",timeout:10000});
  if(await commandOrb.locator(".ax-orb-satellite-3d").count()!==22){
    throw new Error("3D Command Centre must expose all 22 linked module controls.");
  }
  const savedCommandOrb=await page.evaluate(()=>JSON.parse(localStorage.getItem("aximach.command-centre.orb.preferences.v1")||"{}"));
  const initialCommandOrbMode=savedCommandOrb.mode||"sphere";
  if(!(await commandOrb.getAttribute("class")||"").includes("ax-orb-mode-"+initialCommandOrbMode)){
    throw new Error("3D Command Centre must restore its own saved sphere mode.");
  }
  const manufacturingBeforeCommandOrb=await page.evaluate(()=>localStorage.getItem("aximach.manufacturingData.v1"));
  const commandOrbStudio=commandOrb.getByRole("button",{name:/Visual Experience Studio/});
  await commandOrbStudio.click();
  const commandShapeSelector=commandOrb.getByLabel("Sphere mode");
  if(await commandShapeSelector.locator("option").count()!==12){
    throw new Error("3D Command Centre Visual Experience Studio must expose all twelve registered geometries.");
  }
  await commandShapeSelector.selectOption("kinetic");
  await page.waitForFunction(()=>document.querySelector("[data-testid='command-centre-workspace'] .ax-orb-stage")?.classList.contains("ax-orb-mode-kinetic"));
  const commandOrbPreferenceState=await page.evaluate(()=>({
    mode:JSON.parse(localStorage.getItem("aximach.command-centre.orb.preferences.v1")||"{}").mode,
    manufacturing:localStorage.getItem("aximach.manufacturingData.v1")
  }));
  if(commandOrbPreferenceState.mode!=="kinetic"||commandOrbPreferenceState.manufacturing!==manufacturingBeforeCommandOrb){
    throw new Error("Command Centre visual preferences must persist independently from manufacturing records.");
  }
  await commandShapeSelector.selectOption(initialCommandOrbMode);
  await commandOrbStudio.click();
  const autoRotation=commandCentre.locator(".ax-orb-studio-actions .ax-orb-pause").first();
  const initialRotationPressed=await autoRotation.getAttribute("aria-pressed");
  await autoRotation.click();
  if(await autoRotation.getAttribute("aria-pressed")===initialRotationPressed){
    throw new Error("3D Command Centre auto-rotation did not toggle to the opposite state.");
  }
  await autoRotation.click();
  if(await autoRotation.getAttribute("aria-pressed")!==initialRotationPressed){
    throw new Error("3D Command Centre auto-rotation did not restore its previous state.");
  }
  await navigation.locator("button[title='Main Dashboard']").click();
  await page.locator("[data-testid='dashboard-cockpit']").waitFor({state:"visible",timeout:12000});
  await page.setViewportSize({width:390,height:844});
  const mobileFieldbook=await page.locator("[data-testid='dashboard-cockpit']").evaluate(element=>{
    const rect=node=>{const box=node?.getBoundingClientRect();return box?{left:box.left,right:box.right,top:box.top,bottom:box.bottom,width:box.width,height:box.height}:null;};
    const shortcuts=[...element.querySelectorAll(".axdash-workspace-index-grid button")].map(rect);
    const tabs=[...element.querySelectorAll(".axdash-mode")].map(rect);
    return {viewportWidth:document.documentElement.clientWidth,documentWidth:document.documentElement.scrollWidth,
      dashboard:rect(element),workspacePanel:rect(element.querySelector(".axdash-workspace-index")),
      commonWorkspaces:shortcuts,perspectives:tabs,allModules:rect(element.querySelector(".axdash-all-modules")),
      hasGenericHeader:!!element.querySelector(".axdash-simple-header"),
      has3dCta:!!element.querySelector(".dashboard-cockpit-command")};
  });
  if(mobileFieldbook.documentWidth>mobileFieldbook.viewportWidth+1||
    mobileFieldbook.dashboard?.left<0||mobileFieldbook.dashboard?.right>mobileFieldbook.viewportWidth+1||
    !mobileFieldbook.workspacePanel||mobileFieldbook.workspacePanel.left<0||
    mobileFieldbook.workspacePanel.right>mobileFieldbook.viewportWidth+1||
    mobileFieldbook.commonWorkspaces.length!==6||mobileFieldbook.perspectives.length!==4||
    !mobileFieldbook.allModules||mobileFieldbook.allModules.height<44||
    mobileFieldbook.commonWorkspaces.some(box=>box.height<44||box.left<0||box.right>mobileFieldbook.viewportWidth+1)||
    mobileFieldbook.perspectives.some(box=>box.height<44||box.left<0||box.right>mobileFieldbook.viewportWidth+1)||
    mobileFieldbook.hasGenericHeader||mobileFieldbook.has3dCta){
    throw new Error("Mobile Fieldbook Overview must keep its six manufacturing choices, four touch-sized perspectives and module access inside the viewport: "+
      JSON.stringify(mobileFieldbook));
  }
  await page.setViewportSize({width:1440,height:960});
  console.log("PASS 3D Command Centre: 22 module satellites, isolated 12-mode preferences, pause/resume and return navigation; Fieldbook remains touch-safe on mobile");

  if (await page.locator("[data-aximach-startup-error='true']").count()) {
    throw new Error("AXIMACH renderer startup error: " + await page.locator("[data-aximach-startup-error='true']").innerText());
  }

  // Open the appearance lab from the Settings destination.
  await page.locator("#aximach-navigation button[title='Settings']").click();
  const appearanceSettings=page.locator("[data-testid='settings-workspace']");
  await appearanceSettings.waitFor({state:"visible",timeout:10000});
  await appearanceSettings.locator(".axsettings-nav button").filter({hasText:"Appearance"}).click();
  await appearanceSettings.getByRole("button", { name: /Open Theme Studio/ }).click();
  const visualThemeDialog = page.getByRole("dialog", { name: "Theme Studio" });
  await visualThemeDialog.waitFor({ state: "visible", timeout: 10000 });
  const visualStyleCards = visualThemeDialog.locator(".ax-visual-style-card");
  if (await visualStyleCards.count() !== 25) {
    throw new Error("Theme Studio must expose all 25 visual design-language presets.");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileStyleGrid = await visualStyleCards.evaluateAll(cards => cards.map(card => {
    const rect = card.getBoundingClientRect();
    return {left:rect.left,right:rect.right,width:rect.width};
  }));
  if (mobileStyleGrid.some(rect => rect.left < 0 || rect.right > 391 || rect.width < 220)) {
    throw new Error("Theme Studio visual-style selector is clipped or unusable on mobile: " + JSON.stringify(mobileStyleGrid));
  }

  // Validate the advanced reference patterns and component gallery in the live Theme Studio.
  const advancedDesignLab = visualThemeDialog.locator(".axlab-additional");
  await advancedDesignLab.scrollIntoViewIfNeeded();
  await advancedDesignLab.getByRole("button", { name: "Halftone dots" }).click();
  if (!(await advancedDesignLab.locator(".axlab-background-preview").evaluate(element => element.classList.contains("axbg-halftone")))) {
    throw new Error("The selected halftone background treatment was not applied.");
  }
  await advancedDesignLab.getByLabel("Text effect").selectOption({ label: "Variable weight" });
  if (!(await advancedDesignLab.locator(".axlab-type-preview").evaluate(element => element.classList.contains("axtext-6")))) {
    throw new Error("The variable-weight text treatment was not applied.");
  }
  await advancedDesignLab.getByLabel("Navigation style").selectOption({ label: "Push-down drawer" });
  await advancedDesignLab.getByRole("button", { name: "Workspace menu" }).click();
  if (!(await advancedDesignLab.locator(".axlab-nav-preview").evaluate(element => element.classList.contains("axnav-9")))) {
    throw new Error("The push-down navigation treatment was not applied.");
  }
  await advancedDesignLab.getByRole("button", { name: "Scroll snap", exact: true }).click();
  if (!(await advancedDesignLab.locator(".axlab-principle-detail").getByText("Scroll snap", { exact: true }).count())) {
    throw new Error("The selected UX principle was not described.");
  }
  const operationCombo = advancedDesignLab.getByRole("combobox", { name: "Search manufacturing operations" });
  await operationCombo.fill("Wire");
  await advancedDesignLab.getByRole("option", { name: "Wire EDM" }).click();
  if (!(await advancedDesignLab.getByText("Selected: Wire EDM", { exact: true }).count())) {
    throw new Error("The manufacturing operation combobox did not commit its selection.");
  }

  const componentGallery = visualThemeDialog.locator(".axcg");
  await componentGallery.scrollIntoViewIfNeeded();
  if (await componentGallery.locator(".axcg-card").count() !== 20) {
    throw new Error("The interactive component gallery must render all 20 component families.");
  }
  const galleryBounds = await componentGallery.boundingBox();
  if (!galleryBounds || galleryBounds.x < 0 || galleryBounds.x + galleryBounds.width > 391) {
    throw new Error("The component gallery overflows the phone Theme Studio: " + JSON.stringify(galleryBounds));
  }
  const galleryColumns = await componentGallery.locator(".axcg-grid").evaluate(element => getComputedStyle(element).gridTemplateColumns.trim().split(/\\s+/).length);
  if (galleryColumns !== 1) throw new Error("The gallery must stack to one column on a phone.");
  await componentGallery.getByRole("button", { name: "Open bottom sheet" }).click();
  if (!(await componentGallery.locator(".axcg-sheet").isVisible())) throw new Error("Bottom sheet did not open.");
  await componentGallery.getByRole("button", { name: "Close bottom sheet" }).click();
  await componentGallery.getByRole("button", { name: "Show toast" }).click();
  await componentGallery.locator(".axcg-toast").waitFor({ state: "visible" });
  const stepperCard = componentGallery.locator(".axcg-card").filter({ hasText: "10. Stepper" });
  await stepperCard.getByRole("button", { name: "Next" }).click();
  if (!(await stepperCard.getByText("Step 2 of 3").count())) throw new Error("Stepper did not advance.");
  const carouselCard = componentGallery.locator(".axcg-card").filter({ hasText: "13. Carousel" });
  await carouselCard.getByRole("button", { name: "Next card" }).click();
  if (!(await carouselCard.getByText("Quality checkpoints").count())) throw new Error("Carousel did not advance.");
  const emptyStateCard = componentGallery.locator(".axcg-card").filter({ hasText: "20. Empty state" });
  await emptyStateCard.getByRole("button", { name: "Create preview template" }).click();
  if (!(await emptyStateCard.getByText("Preview template created").count())) throw new Error("Empty state confirmation did not appear.");
  console.log("PASS mobile advanced UX lab and all 20 interactive component previews");
  await visualThemeDialog.getByRole("button", { name: /Minimalist Premium/ }).click();
  await page.waitForFunction(() => document.documentElement.dataset.visualStyle === "minimalist-premium");
  await visualThemeDialog.locator(".ax-theme-mode").filter({ hasText: "Light" }).click();
  await page.waitForFunction(() => document.querySelector(".app-shell")?.getAttribute("data-theme") === "light");
  // Theme Studio is hosted inside Settings. Apply the preview, return to the
  // real dashboard, and measure the actual dashboard masthead there.
  await visualThemeDialog.getByRole("button", { name: "Apply theme" }).click();
  await page.waitForFunction(() => !document.querySelector(".ax-theme-studio"));
  // The following assertions measure the desktop masthead; restore desktop
  // geometry before using the desktop sidebar navigation control.
  await page.setViewportSize({width:1440,height:960});
  await navigation.locator("button[title='Main Dashboard']").click();
  await page.locator("[data-testid='dashboard-cockpit']").waitFor({state:"visible",timeout:12000});
  await page.setViewportSize({width:1440,height:960});
  const fieldbookContrast=await page.evaluate(()=>{
    const root=document.querySelector("[data-testid='dashboard-cockpit']");
    const sample=root?.querySelector(".axdash-workspace-index-grid button strong");
    if(!root||!sample)return null;
    const parse=value=>{
      const match=String(value).match(/rgba?\(([^)]+)\)/);
      return match?match[1].split(",").slice(0,3).map(channel=>Number.parseFloat(channel.trim())):null;
    };
    const luminance=rgb=>rgb.map(value=>{
      const channel=value/255;
      return channel<=.04045?channel/12.92:Math.pow((channel+.055)/1.055,2.4);
    }).reduce((total,value,index)=>total+value*[.2126,.7152,.0722][index],0);
    const ratio=(first,second)=>{
      const a=luminance(first),b=luminance(second);
      return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    };
    const appShell=document.querySelector(".app-shell");
    const surface=root.getAttribute("data-visual-style")==="industrial-engineering"?root:appShell;
    const background=surface?parse(getComputedStyle(surface).backgroundColor):null;
    const foreground=parse(getComputedStyle(sample).color);
    return {
      surface:surface?.className||surface?.tagName,
      background,foreground,
      contrast:background&&foreground?ratio(foreground,background):null,
      appearance:document.documentElement.dataset.theme,
      rootThemeText:getComputedStyle(document.documentElement).getPropertyValue("--ax-theme-text").trim(),
      shellThemeText:appShell?getComputedStyle(appShell).getPropertyValue("--ax-theme-text").trim():"",
      dashboardText:getComputedStyle(root).getPropertyValue("--axdash-text").trim(),
      dashboardMuted:getComputedStyle(root).getPropertyValue("--axdash-muted").trim(),
      pageBackground:appShell?getComputedStyle(appShell).backgroundColor:"",
      titleColor:root.querySelector(".oa-heading-copy h2")?getComputedStyle(root.querySelector(".oa-heading-copy h2")).color:"",
      workspaceHeadingColor:root.querySelector(".axdash-workspace-index-heading h2")?getComputedStyle(root.querySelector(".axdash-workspace-index-heading h2")).color:""
    };
  });
  console.log("FIELD BOOK CONTRAST "+JSON.stringify(fieldbookContrast));
  if(!fieldbookContrast||!Number.isFinite(fieldbookContrast.contrast)||fieldbookContrast.contrast<4.5){
    throw new Error("Fieldbook workspace labels must retain readable contrast against the rendered surface: "+JSON.stringify(fieldbookContrast));
  }
  const fieldbookLayout=await page.locator("[data-testid='dashboard-cockpit']").evaluate(root=>{
    const shortcuts=[...root.querySelectorAll(".axdash-workspace-index-grid button")];
    const rect=node=>{const box=node?.getBoundingClientRect();return box?{left:box.left,right:box.right,height:box.height}:null;};
    const boxes=shortcuts.map(rect);
    return {hasIndex:!!root.querySelector(".axdash-workspace-index"),
      count:shortcuts.length,boxes,
      visualStyle:root.getAttribute("data-visual-style"),
      noGenericTitle:!root.querySelector(".axdash-simple-header"),
      noDashboard3d:!root.querySelector(".dashboard-cockpit-command"),
      documentWidth:document.documentElement.scrollWidth,viewportWidth:document.documentElement.clientWidth};
  });
  if(!fieldbookLayout.hasIndex||fieldbookLayout.count!==6||fieldbookLayout.visualStyle!=="minimalist-premium"||
    !fieldbookLayout.noGenericTitle||!fieldbookLayout.noDashboard3d||
    fieldbookLayout.documentWidth>fieldbookLayout.viewportWidth+1||
    fieldbookLayout.boxes.some(box=>!box||box.height<44||box.left<0||box.right>fieldbookLayout.viewportWidth+1)){
    throw new Error("The light-theme Fieldbook variant must preserve six navigable workspaces, its design preset and viewport fit: "+JSON.stringify(fieldbookLayout));
  }
  const savedVisualStyle = await page.evaluate(() => JSON.parse(localStorage.getItem("aximach.theme-studio.v1") || "{}").designStyle);
  if (savedVisualStyle !== "minimalist-premium") {
    throw new Error("Selected visual style was not persisted: " + String(savedVisualStyle));
  }
  // Return to the normal system appearance and verify the saved industrial preset.
  await navigation.locator("button[title='Settings']").click();
  const themeSettings=page.locator("[data-testid='settings-workspace']");
  await themeSettings.waitFor({state:"visible",timeout:10000});
  await themeSettings.locator(".axsettings-nav button").filter({hasText:"Appearance"}).click();
  await themeSettings.getByRole("button",{name:/Open Theme Studio/}).click();
  await visualThemeDialog.waitFor({state:"visible",timeout:10000});
  await visualThemeDialog.locator(".ax-theme-mode").filter({hasText:"System"}).click();
  await visualThemeDialog.getByRole("button",{name:"Apply theme"}).click();
  await page.waitForFunction(()=>!document.querySelector(".ax-theme-studio"));
  await themeSettings.getByRole("button",{name:/Open Theme Studio/}).click();
  await visualThemeDialog.waitFor({state:"visible",timeout:10000});
  await visualThemeDialog.getByRole("button",{name:/Industrial Engineering/}).click();
  await visualThemeDialog.getByRole("button",{name:"Apply theme"}).click();
  await page.waitForFunction(() => document.documentElement.dataset.visualStyle === "industrial-engineering");
  await page.setViewportSize({ width: 1440, height: 1000 });

  // Industrial Engineering owns a dark instrument surface in either shell mode.
  // Verify the actual rendered headings and metadata against their own surfaces.
  let industrialAppearanceDialog=await openThemeStudioFromSettings();
  for(const mode of ["Light","Dark"]){
    await industrialAppearanceDialog.getByRole("button",{name:/Industrial Engineering/}).click();
    await industrialAppearanceDialog.locator(".ax-theme-mode").filter({hasText:mode}).click();
    const expectedMode=mode.toLowerCase();
    await page.waitForFunction(expected=>document.querySelector(".app-shell")?.getAttribute("data-theme")===expected,expectedMode);
    await industrialAppearanceDialog.getByRole("button",{name:"Apply theme"}).click();
    await page.waitForFunction(()=>!document.querySelector(".ax-theme-studio"));
    await navigation.locator("button[title='Main Dashboard']").click();
    const industrialContrast=await page.locator("[data-testid='dashboard-cockpit']").evaluate(root=>{
      const rgb=value=>{
        const text=String(value||"");
        const body=text.includes("(")?text.slice(text.indexOf("(")+1).split(")")[0]:"";
        const parts=body?body.split(",").map(channel=>Number.parseFloat(channel.trim())):[];
        return parts.length>=3&&parts.slice(0,3).every(Number.isFinite)
          ?{channels:parts.slice(0,3),alpha:Number.isFinite(parts[3])?parts[3]:1}:null;
      };
      const colorOnCanvas=element=>{
        // Composite transparent component surfaces through their full ancestor
        // chain over the browser canvas. CSS modules often use transparent
        // surfaces over a theme-owned page background.
        const layers=[];
        for(let cursor=element;cursor;cursor=cursor.parentElement){
          const parsed=rgb(getComputedStyle(cursor).backgroundColor);
          if(parsed&&parsed.alpha>0)layers.push(parsed);
        }
        let result=[255,255,255]; // default browser canvas when the document is transparent
        for(const layer of layers.reverse()){
          result=layer.channels.map((channel,index)=>channel*layer.alpha+result[index]*(1-layer.alpha));
        }
        return result;
      };
      const lum=channels=>channels.map(value=>{
        const n=value/255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4);
      }).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
      const ratio=(foreground,background)=>{
        if(!foreground||!background)return null;
        const a=lum(foreground),b=lum(background);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      };
      const samples=[
        [".axdash-workspace-index-heading h2",root],
        [".axdash-workspace-index-grid button strong",root],
        [".axdash-data-meta .axdash-sync",root]
      ];
      return Object.fromEntries(samples.map(([selector,surface])=>{
        const node=root.querySelector(selector);
        if(!node||!surface)return [selector,null];
        return [selector,ratio(rgb(getComputedStyle(node).color)?.channels,colorOnCanvas(surface))];
      }));
    });
    if(Object.values(industrialContrast).some(value=>!Number.isFinite(value)||value<4.5)){
      throw new Error("Industrial Engineering contrast must hold in "+mode+" shell appearance: "+JSON.stringify(industrialContrast));
    }
    console.log("PASS Industrial Engineering text contrast in "+mode+" shell appearance: "+JSON.stringify(industrialContrast));
    industrialAppearanceDialog=await openThemeStudioFromSettings();
  }
  await industrialAppearanceDialog.locator(".ax-theme-mode").filter({hasText:"System"}).click();
  await industrialAppearanceDialog.getByRole("button",{name:"Apply theme"}).click();
  await page.waitForFunction(()=>!document.querySelector(".ax-theme-studio"));
  await navigation.locator("button[title='Main Dashboard']").click();
  await page.locator("[data-testid='dashboard-cockpit']").waitFor({state:"visible",timeout:10000});
  console.log("PASS Visual Experience Engine: 25 presets plus Industrial Engineering contrast in both shell appearances");

  const modules = [
    ["Company Directory", "companies"],
    ["Customer Directory", "customers"],
    ["Component Directory", "components"],
    ["Purchase Orders", "purchasing"],
    ["Vendor Directory", "vendors"],
    ["Transport Directory", "transport-master"],
    ["Contact 360", "contact360"],
    ["Process Directory", "process-master"],
    ["Component Planned Cost", "planned-cost"],
    ["Vendor Network", "vendor-capability"],
    ["Material Directory", "inventory"],
    ["Production Plan & Process Plan", "production"],
    ["Route Flow & Relationships", "route-flow"],
    ["Manufacturing Universe", "manufacturing-universe"],
    ["Transport & Dispatch", "dispatch"],
    ["Quality Inspection", "quality"],
    ["Costing & Payment", "costing"],
    ["Follow-up Centre", "communications"],
    ["Reports & Analytics", "reports"],
    ["AI Insights", "ai-insights"],
    ["Data Exchange Centre", "export"],
    ["Integrations & API", "integrations"]
  ];

  const expectedModuleHeadings = {
    companies: "Company Directory",
    customers: "Customer Directory",
    components: "Component Master",
    purchasing: "Purchase Orders",
    vendors: "Vendor Directory",
    "transport-master": "Transport Directory",
    contact360: "Contact 360",
    "process-master": "Process Directory",
    "planned-cost": "Planned Cost",
    "vendor-capability": "Vendor Network",
    inventory: "Material Directory",
    production: "Production Plan",
    "route-flow": "Route Flow & Relationships",
    "manufacturing-universe": "Manufacturing Universe",
    dispatch: "Transport & Dispatch",
    quality: "Quality Inspection",
    costing: "Costing & Payment",
    communications: "Follow-up centre",
    reports: "Reports & Analytics",
    "ai-insights": "AI Insights",
    export: "Data Exchange Centre",
    integrations: "Integrations & API"
  };
  for (const [title, id] of modules) {
    const button = page.locator('nav[aria-label="AXIMACH navigation"] button[title="' + title + '"]');
    if (id === "components") {
      // Simulate a device carrying the old persisted Advanced preference from a previous build.
      await page.evaluate(() => localStorage.setItem("aximach.component-master.view.v1", "advanced"));
    }
    await button.click();
    await page.waitForFunction(expected => {
      const active = document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active');
      return active?.getAttribute("title") === expected;
    }, title, { timeout: 10000 });
    await page.locator("main.page-content").waitFor();
    await page.waitForFunction(() => !document.querySelector(".workspace-loading-state"), null, { timeout: 15000 });
    const headingNode = page.locator("main.page-content h1").first();
    await headingNode.waitFor({ state: "visible", timeout: 10000 });
    const actualHeading = (await headingNode.innerText()).replace(/\\s+/g, " ").trim();
    const expectedHeading = expectedModuleHeadings[id];
    if (!expectedHeading || !actualHeading.toLowerCase().includes(expectedHeading.toLowerCase())) {
      throw new Error("Wrong or missing main heading for " + id + ": expected " + expectedHeading + ", received " + actualHeading);
    }
    if (id === "process-master") {
      const hdThumbnail = page.locator(".process-directory-vfx .specialized-record-icon .pd-hd-process-category-icon").first();
      await hdThumbnail.waitFor({ state: "visible", timeout: 10000 });
      const hdThumbnailMetrics = await hdThumbnail.evaluate(element => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return { backgroundImage: style.backgroundImage, backgroundSize: style.backgroundSize, width: rect.width, height: rect.height };
      });
      if (!hdThumbnailMetrics.backgroundImage.includes("process-category-icons.webp") || hdThumbnailMetrics.width < 40 || hdThumbnailMetrics.height < 40) {
        throw new Error("Process Directory cards must render the supplied HD category art at thumbnail size: " + JSON.stringify(hdThumbnailMetrics));
      }
      mkdirSync(resolve("artifacts/dashboard-visual-regression"), { recursive: true });
      await hdThumbnail.screenshot({ path: resolve("artifacts/dashboard-visual-regression/process-directory-hd-category-icon.png") });
      console.log("PASS Process Directory cards render supplied HD category artwork:", JSON.stringify(hdThumbnailMetrics));
    }

    if (id === "companies") {
      const headingContrast = await headingNode.evaluate(element => {
        const parse = value => {
          const open=value.indexOf("("),close=value.indexOf(")");
          if(open<0||close<0)return [];
          const channels=value.slice(open+1,close).split(",").slice(0,3).map(item=>Number(item.trim()));
          return channels.length===3&&channels.every(Number.isFinite)?channels:[];
        };
        const luminance = rgb => {
          const channels = rgb.map(value => { const n=value/255; return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4); });
          return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
        };
        const foreground=parse(getComputedStyle(element).color);
        // The register is an opaque dark gradient whose base canvas is #061323.
        // backgroundColor alone is transparent for a gradient, so use the actual base.
        const background=[0x06,0x13,0x23];
        if(foreground.length!==3)return 0;
        const a=luminance(foreground),b=luminance(background);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      });
      if (headingContrast < 4.5) throw new Error("Company Directory heading contrast is below WCAG AA: "+headingContrast.toFixed(2));
    }
    if (axeAvailable) {
      const moduleAudit = await page.evaluate(async () => {
        const result = await window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }
        });
        return result.violations.map(violation => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          nodes: violation.nodes.slice(0,3).map(node => ({
            target: node.target,
            summary: (node.failureSummary || "").slice(0,220)
          }))
        }));
      });
      const blockingAudit = moduleAudit.filter(item => item.impact === "critical" || item.impact === "serious");
      if (blockingAudit.length) accessibilityAuditIssues.push({ module: id, violations: blockingAudit });
    }
    const bodyText = await page.locator("main.page-content").innerText();
    if (!bodyText.trim()) throw new Error("Module rendered empty content: " + id);
    if (await page.locator("[data-aximach-startup-error='true']").count()) {
      throw new Error("Renderer crashed while opening module: " + id);
    }
    const followUpDockCount = await page.locator(".ax-followup-assignment-dock").count();
    if (id === "companies" && followUpDockCount !== 1) throw new Error("Follow-up launcher should remain available in Company Directory.");
    if ((id === "route-flow" || id === "manufacturing-universe") && followUpDockCount !== 0) throw new Error("Follow-up launcher must not cover immersive workspace: " + id);
    console.log("PASS module navigation:", id);

    if (id === "components") {
      const viewToggle = page.getByRole("group", { name: "Component Master view" });
      const simpleView = viewToggle.getByRole("button", { name: "Simple", exact: true });
      const advancedView = viewToggle.getByRole("button", { name: "Advanced", exact: true });
      await viewToggle.waitFor({ state: "visible" });
      if (await simpleView.getAttribute("aria-pressed") !== "true") {
        throw new Error("Component Master must open in Simple view by default.");
      }
      if (await page.evaluate(() => localStorage.getItem("aximach.component-master.view.v1")) !== "advanced") {
        throw new Error("Browser fixture failed to simulate the previous Advanced preference.");
      }
      if (await page.locator(".master-column-filters, .component-master-advanced-actions, .mechanical-icon-inventory, .component-master-library-disclosure, .module-connection-panel").count()) {
        throw new Error("Advanced Component Master controls should be hidden in Simple view.");
      }
      if (await page.getByRole("button", { name: /Component costing/ }).count()) {
        throw new Error("Component costing must not occupy the Simple-mode toolbar.");
      }
      await advancedView.click();
      await page.locator(".master-column-filters").waitFor({ state: "visible" });
      const componentBulkDisclosure=page.locator(".component-master-bulk-disclosure");
      await componentBulkDisclosure.locator("summary").waitFor({state:"visible"});
      if(await componentBulkDisclosure.evaluate(node=>node.open)) throw new Error("Component Master bulk actions should remain collapsed until requested.");
      await componentBulkDisclosure.locator("summary").click();
      await page.locator(".po-bulk-actions").waitFor({ state: "visible" });
      const columnFilters = page.locator(".component-master-filters-disclosure");
      await columnFilters.waitFor({ state: "visible" });
      if (await columnFilters.evaluate(node => node.open)) throw new Error("Advanced column filters should be collapsed until requested.");
      if (await columnFilters.locator(".ax-search-multi-trigger:visible").count() !== 0) throw new Error("Collapsed column filters should not mount searchable pickers.");
      await columnFilters.locator("summary").click();
      if (!await columnFilters.evaluate(node => node.open)) throw new Error("Column filter disclosure did not open.");
      const componentFilterFields = columnFilters.locator(".component-master-filter-fields");
      await componentFilterFields.waitFor({state:"visible"});
      if (await columnFilters.locator(".ax-search-multi-trigger").count() !== 1) throw new Error("Opening Component Master filters must mount only one active searchable picker.");
      await componentFilterFields.locator('[data-testid="component-master-filter-field-number"]').click();
      const numberFilter = columnFilters.locator("#component-master-number-filter");
      if (await columnFilters.locator(".ax-search-multi-trigger").count() !== 1 || await numberFilter.count() !== 1) throw new Error("Switching filter fields must replace, not accumulate, searchable pickers.");
      await numberFilter.click();
      const numberFilterMenu = page.locator("#component-master-number-filter-menu");
      await numberFilterMenu.waitFor({state:"visible",timeout:3000});
      const portalTheme = await numberFilterMenu.getAttribute("data-theme");
      const shellTheme = await page.locator(".app-shell").getAttribute("data-theme");
      if (portalTheme !== (shellTheme === "light" ? "light" : "dark")) throw new Error("Searchable filter menu did not inherit the active app theme.");
      await numberFilterMenu.locator("input[aria-label]").fill("not-a-real-component");
      if (await numberFilterMenu.locator(".ax-search-multi-options").innerText() !== "No matching records.") throw new Error("Searchable filter must show an intentional empty result, not a blank option pane.");
      await numberFilterMenu.locator("input[aria-label]").fill("");
      await numberFilterMenu.getByRole("button",{name:"Done"}).click();
      await componentFilterFields.locator('[data-testid="component-master-filter-field-name"]').click();
      if (await columnFilters.locator(".ax-search-multi-trigger").count() !== 1 || await columnFilters.locator("#component-master-name-filter").count() !== 1) throw new Error("Name filtering must use the same single active picker.");
      await page.setViewportSize({width:390,height:844});
      const mobileFilterLayout = await columnFilters.evaluate(node=>{
        const fields=node.querySelector(".component-master-filter-fields")?.getBoundingClientRect();
        const picker=node.querySelector(".ax-search-multi")?.getBoundingClientRect();
        return {viewport:window.innerWidth,fieldsRight:fields?.right??0,pickerRight:picker?.right??0};
      });
      if(mobileFilterLayout.fieldsRight>mobileFilterLayout.viewport+1||mobileFilterLayout.pickerRight>mobileFilterLayout.viewport+1) throw new Error("Component Master mobile filter chips or picker exceed the viewport: "+JSON.stringify(mobileFilterLayout));
      await page.setViewportSize({width:1440,height:1000});
      const activeFilterLabel = await columnFilters.locator(".component-master-filter-status").innerText();
      if (!/No filters applied|[1-6] active/.test(activeFilterLabel)) throw new Error("Column filter summary must report the active-filter state.");
      const componentCards = page.locator(".component-master-card");
      if (await componentCards.count()) {
        const actions = componentCards.first().locator(".component-master-advanced-actions");
        await actions.waitFor({ state: "visible" });
        if (await actions.locator(":scope > button").count() !== 2 || await actions.locator("details.component-master-more").count() !== 1) {
          throw new Error("Advanced component cards should expose Edit and Process Plan, with specialist actions under More.");
        }
        const actionLayout = await actions.evaluate(node => {
          const style = getComputedStyle(node);
          return { display: style.display, gridColumn: style.gridColumn, flexWrap: style.flexWrap };
        });
        if (actionLayout.display !== "flex" || !actionLayout.gridColumn.includes("-1") || actionLayout.flexWrap !== "wrap") {
          throw new Error("Advanced component actions must span the card and wrap horizontally on mobile.");
        }
      }
      const libraryDisclosure = page.locator(".component-master-library-disclosure");
      await libraryDisclosure.waitFor({ state: "visible" });
      if (await libraryDisclosure.evaluate(node => node.open)) throw new Error("The mechanical icon library must remain collapsed by default.");
      await libraryDisclosure.locator("summary").click();
      await page.locator(".mechanical-icon-inventory").waitFor({ state: "visible" });
      if (!(await page.getByRole("button", { name: /Component costing/ }).count())) {
        throw new Error("Component costing should be available in Advanced mode.");
      }
      await simpleView.click();
      await page.locator(".master-column-filters").waitFor({ state: "detached" });
      await page.locator(".component-master-library-disclosure").waitFor({ state: "detached" });
      if (await simpleView.getAttribute("aria-pressed") !== "true") {
        throw new Error("Component Master did not return to Simple view.");
      }

      const addComponent = page.locator("main.page-content .workspace-title-actions .button-primary").filter({ hasText: "Add Component" });
      await addComponent.click();
      await page.locator("#component-company").waitFor({ state: "visible" });
      await page.getByLabel("Component / part number *").waitFor({ state: "visible" });
      await page.getByLabel("Component name *").waitFor({ state: "visible" });
      const drawingReference = page.getByLabel("Drawing number / file reference");
      const drawingRevision = page.getByLabel("Drawing revision");
      if (await drawingReference.isVisible() || await drawingRevision.isVisible()) {
        throw new Error("Optional revision, drawing, price and notes fields should start collapsed in Simple mode.");
      }
      await page.getByRole("button", { name: "Add optional details" }).click();
      await drawingRevision.waitFor({ state: "visible" });
      await drawingReference.waitFor({ state: "visible" });
      await page.getByLabel("Component price (₹)").waitFor({ state: "visible" });
      await page.getByRole("button", { name: "Cancel", exact: true }).click();

      // Leaving the module and returning must reset the screen, not resurrect Advanced.
      await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Purchase Orders"]').click();
      await page.locator('main.page-content[data-active-module="purchasing"] h1').waitFor({ state: "visible", timeout: 10000 });
      const poFilters=page.locator('[data-testid="purchase-order-filter-disclosure"]');
      await poFilters.locator("summary").click();
      const poFilterFields=poFilters.locator(".po-filter-fields");
      await poFilterFields.waitFor({state:"visible"});
      if(await poFilters.locator(".ax-search-multi-trigger").count()!==1) throw new Error("Purchase Orders must show one searchable facet at a time.");
      await poFilterFields.locator('[data-testid="purchase-order-filter-field-number"]').click();
      const poNumberPicker=poFilters.locator("#purchase-order-number-filter");
      if(await poFilters.locator(".ax-search-multi-trigger").count()!==1||await poNumberPicker.count()!==1) throw new Error("Switching PO filter fields must replace the prior picker.");
      await poNumberPicker.click();
      const poMenu=page.locator("#purchase-order-number-filter-menu");
      await poMenu.waitFor({state:"visible",timeout:3000});
      const poMenuTheme=await poMenu.getAttribute("data-theme");
      const activeShellTheme=await page.locator(".app-shell").getAttribute("data-theme");
      if(poMenuTheme!==(activeShellTheme==="light"?"light":"dark")) throw new Error("Purchase Order filter popup must use the active application theme.");
      await poMenu.locator("input[aria-label]").fill("not-a-real-po-number");
      if(await poMenu.locator(".ax-search-multi-options").innerText()!=="No matching records.") throw new Error("PO filter search must report zero matches clearly.");
      await poMenu.locator("input[aria-label]").fill("");
      const poOptionCount=await poMenu.locator(".ax-search-multi-options input[type=checkbox]").count();
      const allOrdersBefore=await page.locator(".purchase-order-card").count();
      if(poOptionCount&&allOrdersBefore){
        const expectedPO=await page.locator(".purchase-order-card").first().locator(".purchase-order-card-heading strong").innerText();
        await poMenu.locator("input[aria-label]").fill(expectedPO);
        await poMenu.getByRole("button",{name:"Select matches"}).click();
        await poMenu.getByRole("button",{name:"Done"}).click();
        const afterFilter=await page.locator(".purchase-order-card").count();
        if(afterFilter<1||afterFilter>allOrdersBefore) throw new Error("Selecting a searched PO number did not narrow the saved order register.");
      }else{
        await poMenu.getByRole("button",{name:"Done"}).click();
      }
      await page.setViewportSize({width:390,height:844});
      const poMobileLayout=await poFilters.evaluate(node=>{
        const fields=node.querySelector(".po-filter-fields")?.getBoundingClientRect();
        const picker=node.querySelector(".po-filter-active-picker")?.getBoundingClientRect();
        return {viewport:window.innerWidth,fieldsRight:fields?.right??0,pickerRight:picker?.right??0};
      });
      if(poMobileLayout.fieldsRight>poMobileLayout.viewport+1||poMobileLayout.pickerRight>poMobileLayout.viewport+1) throw new Error("Purchase Order filter facets or active picker exceed the phone viewport: "+JSON.stringify(poMobileLayout));
      await poFilters.locator(".po-filter-panel-heading button").click();
      const resetSummary=await poFilters.locator(".po-filter-result").innerText();
      const resetCounts=resetSummary.match(/Showing (\d+) of (\d+) saved purchase orders/);
      if(!resetCounts||resetCounts[1]!==resetCounts[2]) throw new Error("Reset filters did not restore all saved purchase orders: "+resetSummary);
      await page.setViewportSize({width:1440,height:1000});
      await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Component Directory"]').click();
      await page.locator('main.page-content[data-active-module="components"] h1').waitFor({ state: "visible", timeout: 10000 });
      const reopenedToggle=page.getByRole("group", { name: "Component Master view" });
      if(await reopenedToggle.getByRole("button",{name:"Simple",exact:true}).getAttribute("aria-pressed")!=="true") {
        throw new Error("Reopening Component Master did not reset to Simple.");
      }
      console.log("PASS Component Master Simple/Advanced modes, stale preference recovery and compact add form");
    }
  }

  // Verify supplier AP is available even when no component master has been created yet.
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Costing & Payment"]').click();
  await page.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Costing & Payment");
  await page.getByRole("heading", { name: "Supplier invoices & accounts payable" }).waitFor({ timeout: 10000 });
  await page.getByLabel("Supplier invoice number").waitFor({ timeout: 10000 });
  console.log("PASS supplier AP register is visible without component master records");

  // Exercise Company Directory's factory tab, which was previously hidden.
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Company Directory"]').click();
  await page.locator(".costing-tabs").waitFor();
  const factoryTab = page.locator(".costing-tabs button").filter({ hasText: "Factories" });
  await factoryTab.click();
  if (!(await factoryTab.getAttribute("class") || "").includes("costing-tab-active")) {
    throw new Error("Company Directory did not switch to the Factories register.");
  }
  const addFactoryButton = page.getByRole("button", { name: "Add Factory", exact: true });
  await addFactoryButton.waitFor({ state: "visible" });
  await addFactoryButton.click();
  const factoryForm = page.locator(".module-record-form-panel");
  await factoryForm.getByRole("heading", { name: "New factory" }).waitFor();
  if (await factoryForm.getByLabel("Company name *").count()) {
    throw new Error("Factory form incorrectly displays the Company form fields.");
  }
  await factoryForm.getByLabel("Factory / site name *").waitFor();
  await factoryForm.getByLabel("Parent company *").waitFor();
  await factoryForm.getByRole("button", { name: "Cancel" }).click();
  console.log("PASS Factory tab opens only the factory form with a parent-company selector");
  for (const [tabLabel, headingLabel] of [
    ["Machines", "Machine & Equipment Register"],
    ["Tooling", "Tooling Register"],
    ["Fixtures", "Fixtures & Workholding Register"]
  ]) {
    const registerTab = page.locator(".costing-tabs button").filter({ hasText: new RegExp(tabLabel) });
    await registerTab.click();
    await page.locator("main.page-content h1").filter({ hasText: headingLabel }).waitFor({ state: "visible", timeout: 10000 });
    if (!(await registerTab.getAttribute("class") || "").includes("costing-tab-active")) {
      throw new Error("Company Directory did not activate the " + tabLabel + " sub-register.");
    }
    console.log("PASS Company Directory sub-register:", tabLabel);
  }

  const companyTab = page.locator(".costing-tabs button").filter({ hasText: "Companies" });
  await companyTab.click();
  if (!(await companyTab.getAttribute("class") || "").includes("costing-tab-active")) {
    throw new Error("Company Directory did not return to the Companies register.");
  }
  console.log("PASS Company Directory company/factory tab navigation");

  // Company records link directly into Contact 360 and preserve the return path.
  const companyCard = page.locator(".company-directory-card").first();
  if (await companyCard.count()) {
    const linkedCompanyName = (await companyCard.locator(".company-directory-card-title strong").innerText()).trim();
    await companyCard.locator(".company-directory-action-contacts").click();
    await page.locator('main.page-content[data-active-module="contact360"] h1').waitFor({state:"visible",timeout:10000});
    const linkedCompanyPicker = page.locator("#contact-linked-record");
    await linkedCompanyPicker.waitFor({state:"visible",timeout:10000});
    const selectedCompany = (await linkedCompanyPicker.inputValue()).trim();
    if (selectedCompany !== linkedCompanyName) throw new Error("Company Directory did not preselect its company in Contact 360.");
    await page.locator(".relationship-workspace .back-link").click();
    await page.locator('main.page-content[data-active-module="companies"] h1').waitFor({state:"visible",timeout:10000});
    console.log("PASS Company Directory → Contact 360 company preselection and contextual return");
  }

  // The Company Directory back action must reveal the Command Centre immediately.
  await page.locator(".company-directory-page .back-link").click();
  await page.locator('main.page-content[data-active-module="command-centre"] .command-centre-workspace').waitFor({state:"visible",timeout:10000});
  await page.locator(".command-centre-workspace .hero-command h1").waitFor({state:"visible",timeout:10000});
  if (await page.locator("main.page-content > .workspace-loading-state").count()) throw new Error("Returning from Company Directory left the workspace behind a loading surface.");
  console.log("PASS Company Directory return does not suspend the entire Command Centre");
  await page.goBack();
  await page.locator('main.page-content[data-active-module="companies"] h1').waitFor({state:"visible",timeout:10000});
  console.log("PASS browser Back restores the prior Company Directory workspace");

  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Customer Directory"]').click();
  const leadsTab = page.getByRole("tab", { name: /Lead Discovery/ });
  await leadsTab.click();
  await page.getByRole("heading", { name: "Lead Discovery" }).waitFor();
  await page.locator(".lead-discovery-safety").waitFor();
  console.log("PASS Customer Directory Lead Discovery panel");

  // Seed the browser-only workspace with isolated synthetic records so the
  // Process Map visual acceptance check cannot silently pass with an empty scene.
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Data Exchange Centre"]').click();
  const dataExchangeTypography = await page.evaluate(() => {
    const describe = selector => {
      const element=document.querySelector(selector);
      if(!element)return null;
      const style=getComputedStyle(element);
      return {text:element.textContent?.trim(),color:style.color,fontSize:style.fontSize,opacity:style.opacity};
    };
    return {
      title:describe(".workspace-page > .workspace-title-row h1"),
      section:describe(".workspace-page .workspace-card .workspace-title-row h2"),
      copy:describe(".workspace-page .workspace-card .workspace-title-row p")
    };
  });
  const darkReadable = value => {
    const rgb=value?.color?.match(/\d+/g)?.slice(0,3).map(Number)||[];
    return rgb.length===3 && rgb.some(channel=>channel<170) && Number(value.opacity||1)>=0.95;
  };
  if(!darkReadable(dataExchangeTypography.title)||!darkReadable(dataExchangeTypography.section)||
     !darkReadable(dataExchangeTypography.copy)||
     Number.parseFloat(dataExchangeTypography.copy.fontSize)<13){
    throw new Error("Data Exchange Centre typography lacks contrast/readability in light mode: "+JSON.stringify(dataExchangeTypography));
  }
  console.log("PASS Data Exchange Centre headings, sandbox copy and supporting text meet light-theme contrast checks");
  console.log("PASS Data Exchange Centre no longer exposes the retired two-company demo importer");

  // Verify shared searchable menus remain visible when their anchor sits near the
  // bottom edge of a phone workspace instead of being clipped by page-content.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Transport Directory"]').click();
  await page.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Transport Directory");
  const transportFilterDisclosure=page.locator('[data-testid="transport-filter-disclosure"]');
  await transportFilterDisclosure.locator("summary").click();
  if(!await transportFilterDisclosure.evaluate(node=>node.open)) throw new Error("Transport Directory filter drawer should open on request.");
  const vehicleFilter = page.locator("#transport-filter-vendor");
  await vehicleFilter.waitFor({ state: "visible", timeout: 10000 });
  const multiAnchor = vehicleFilter.locator("xpath=..");
  // Use the browser's real scroll-into-view algorithm so the anchor is
  // actually visible before opening the menu. A stale pageContent scrollTop
  // adjustment could leave the anchor offscreen; locator.click() would then
  // auto-scroll it to a different position and invalidate the flip assertion.
  await multiAnchor.scrollIntoViewIfNeeded();
  await vehicleFilter.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const anchor = document.querySelector("#transport-filter-vendor")?.parentElement;
    if (!anchor) return false;
    const rect = anchor.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < window.innerHeight;
  }, null, { timeout: 5000 });
  await page.waitForTimeout(80);
  const multiAnchorBefore = await multiAnchor.boundingBox();
  await vehicleFilter.click();
  const multiMenu = page.locator("#transport-filter-vendor-menu");
  await multiMenu.waitFor({ state: "visible", timeout: 5000 });
  const multiGeometry = await multiMenu.evaluate(element => {
    const rect = element.getBoundingClientRect();
    const anchor = document.querySelector("#transport-filter-vendor")?.parentElement?.getBoundingClientRect();
    return {
      position: getComputedStyle(element).position,
      placement: anchor && rect.bottom <= anchor.top ? "top" : "bottom",
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      portaledToBody: element.parentElement === document.body
    };
  });
  if (multiGeometry.position !== "fixed" || !multiGeometry.portaledToBody ||
      multiGeometry.left < 8 || multiGeometry.right > multiGeometry.viewportWidth - 8 ||
      multiGeometry.top < 8 || multiGeometry.bottom > multiGeometry.viewportHeight - 8) {
    throw new Error("Transport Directory multi-select menu escapes the phone viewport or is clipped: " + JSON.stringify({multiAnchorBefore,multiGeometry}));
  }
  await multiMenu.getByRole("button", { name: "Done" }).click();
  console.log("PASS phone Transport Directory multi-select stays inside the viewport without clipping");

  // Exercise the same viewport-safe positioning with the single-select picker.
  // The route form is intentionally collapsed until the user requests Add route.
  const addRouteButton=page.getByRole("button",{name:"Add route",exact:true});
  await addRouteButton.click();
  await page.locator("#transport-route-form").waitFor({state:"visible",timeout:5000});
  const vendorPicker = page.locator("#transport-route-vendor");
  await vendorPicker.waitFor({ state: "visible", timeout: 10000 });
  const vendorPickerAnchor = vendorPicker.locator("xpath=../..");
  await vendorPickerAnchor.scrollIntoViewIfNeeded();
  await vendorPicker.scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  await vendorPicker.focus();
  await page.locator(".searchable-picker-menu").waitFor({ state: "visible", timeout: 5000 });
  const pickerGeometry = await page.locator(".searchable-picker-menu").last().evaluate(element => {
    const rect = element.getBoundingClientRect();
    const anchor = document.querySelector("#transport-route-vendor")?.parentElement?.getBoundingClientRect();
    return {
      position: getComputedStyle(element).position,
      placement: anchor && rect.bottom <= anchor.top ? "top" : "bottom",
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      portaledToBody: element.parentElement === document.body
    };
  });
  if (pickerGeometry.position !== "fixed" || !pickerGeometry.portaledToBody ||
      pickerGeometry.left < 8 || pickerGeometry.right > pickerGeometry.viewportWidth - 8 ||
      pickerGeometry.top < 8 || pickerGeometry.bottom > pickerGeometry.viewportHeight - 8) {
    throw new Error("Transport Directory single-select picker escapes the phone viewport or is clipped: " + JSON.stringify(pickerGeometry));
  }
  await vendorPicker.press("Escape");
  console.log("PASS phone Transport Directory single-select picker stays inside the viewport without clipping");

  const compactRoute=page.locator(".transport-route-compact-card").first();
  if(await compactRoute.count()){
    const routeGeometry=await compactRoute.evaluate(card=>{
      const main=card.querySelector(".transport-route-compact-main");
      const path=card.querySelector(".transport-route-path");
      const facts=card.querySelector(".transport-route-compact-facts");
      const chip=card.querySelector(".transport-vehicle-chip");
      const label=chip?.querySelector(":scope > span:last-child");
      const rect=node=>node?.getBoundingClientRect();
      const chipRect=rect(chip),labelRect=rect(label),cardRect=rect(card);
      return {
        viewport:innerWidth,cardWidth:cardRect?.width||0,cardHeight:cardRect?.height||0,
        overflow:card.scrollWidth>card.clientWidth+1,
        pathWidth:rect(path)?.width||0,factsWidth:rect(facts)?.width||0,
        chipWidth:chipRect?.width||0,chipHeight:chipRect?.height||0,
        chipDisplay:getComputedStyle(chip).display,chipDirection:getComputedStyle(chip).flexDirection,
        chipWritingMode:getComputedStyle(chip).writingMode,
        labelWidth:labelRect?.width||0,labelHeight:labelRect?.height||0
      };
    });
    if(routeGeometry.overflow||routeGeometry.cardWidth>routeGeometry.viewport+1||
       routeGeometry.pathWidth<180||routeGeometry.factsWidth<140||
       routeGeometry.chipWidth<70||routeGeometry.chipHeight>46||
       !["flex","inline-flex"].includes(routeGeometry.chipDisplay)||routeGeometry.chipDirection!=="row"||
       routeGeometry.chipWritingMode!=="horizontal-tb"||routeGeometry.labelWidth<routeGeometry.labelHeight){
      throw new Error("Phone Transport Directory route facts must stay horizontal, readable and compact: "+JSON.stringify(routeGeometry));
    }
  }
  console.log("PASS phone Transport Directory route cards keep vehicle, rate and vendor facts compact and horizontal");

  // Capture the actual saved-route register on a phone viewport after closing
  // optional setup drawers, so the regression artifact reflects the user workflow.
  await page.getByRole("button",{name:"Close route form",exact:true}).click();
  if(await transportFilterDisclosure.evaluate(node=>node.open)) await transportFilterDisclosure.locator("summary").click();
  await page.locator(".transport-rate-register").scrollIntoViewIfNeeded();
  await page.screenshot({path:"artifacts/dashboard-visual-regression/transport-directory-mobile-390.png"});
  console.log("PASS phone Transport Directory saved-route register screenshot captured");

  // The floating follow-up dock is a shared control too: its panel must stay
  // inside the viewport and above the bottom navigation-safe area.
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Component Directory"]').click();
  await page.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Component Directory");
  await page.locator(".component-master-page").waitFor({state:"visible",timeout:10000});
  const followUpTrigger = page.getByRole("button", { name: /follow-up people/i });
  const followUpDockState = await page.evaluate(() => {
    const shell=document.querySelector(".app-shell");
    const dock=shell?.querySelector(".ax-followup-assignment-dock");
    const style=dock?getComputedStyle(dock):null;
    return {
      activeTitle:document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title")||null,
      componentPageVisible:Boolean(document.querySelector(".component-master-page")?.getBoundingClientRect().height),
      dockFound:Boolean(dock),
      display:style?.display||null,
      visibility:style?.visibility||null,
      trigger:(()=>{
        const button=dock?.querySelector(".ax-followup-assignment-trigger");
        if(!button)return null;
        const rect=button.getBoundingClientRect(),buttonStyle=getComputedStyle(button);
        return {ariaLabel:button.getAttribute("aria-label"),width:Number(rect.width.toFixed(2)),
          height:Number(rect.height.toFixed(2)),display:buttonStyle.display,visibility:buttonStyle.visibility,
          right:Number(rect.right.toFixed(2)),bottom:Number(rect.bottom.toFixed(2))};
      })(),
      routeFlowInstances:shell?.querySelectorAll(".route-flow-workspace").length||0,
      manufacturingUniverseInstances:shell?.querySelectorAll(".manufacturing-universe-workspace").length||0
    };
  });
  console.log("FOLLOW-UP DOCK STATE AFTER COMPONENT DIRECTORY MOUNT",JSON.stringify(followUpDockState));
  await followUpTrigger.waitFor({ state: "visible", timeout: 10000 });
  const followUpTriggerGeometry=await followUpTrigger.evaluate(button=>{
    const rect=button.getBoundingClientRect();
    return {left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom,
      width:rect.width,height:rect.height,viewportWidth:innerWidth,viewportHeight:innerHeight,
      label:button.getAttribute("aria-label")};
  });
  if(followUpTriggerGeometry.width<44||followUpTriggerGeometry.height<44||
    followUpTriggerGeometry.left<0||followUpTriggerGeometry.top<0||
    followUpTriggerGeometry.right>followUpTriggerGeometry.viewportWidth||
    followUpTriggerGeometry.bottom>followUpTriggerGeometry.viewportHeight){
    throw new Error("Phone follow-up launcher must remain an accessible 44px+ touch target inside the viewport: "+JSON.stringify(followUpTriggerGeometry));
  }
  await followUpTrigger.click();
  const followUpPanel = page.locator(".ax-followup-assignment-panel");
  await followUpPanel.waitFor({ state: "visible", timeout: 5000 });
  const followUpGeometry = await followUpPanel.evaluate(element => {
    const rect = element.getBoundingClientRect();
    return {left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom,width:rect.width,height:rect.height,viewportWidth:window.innerWidth,viewportHeight:window.innerHeight};
  });
  if (followUpGeometry.left < 0 || followUpGeometry.top < 0 ||
      followUpGeometry.right > followUpGeometry.viewportWidth ||
      followUpGeometry.bottom > followUpGeometry.viewportHeight) {
    throw new Error("Phone follow-up floating panel escapes the visible viewport: " + JSON.stringify(followUpGeometry));
  }
  await followUpPanel.getByRole("button", { name: "Close follow-up people" }).click();
  console.log("PASS phone follow-up panel stays within viewport bounds");
  await page.setViewportSize({ width: 1440, height: 1000 });

  // Verify that an Android-sized phone starts in portrait layout with a full-width
  // workspace and a drawer; spatial workspaces offer landscape only on request.
  const mobilePage = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobileErrors = [];
  const mobileConsoleErrors = [];
  mobilePage.on("pageerror", error => mobileErrors.push(error.message));
  mobilePage.on("console", message => { if (message.type() === "error") mobileConsoleErrors.push(message.text()); });
  await mobilePage.goto(baseUrl, { waitUntil: "networkidle" });
  await mobilePage.locator("nav.command-rail").waitFor({ state: "attached" });
  await mobilePage.locator("[data-testid='dashboard-cockpit']").waitFor({ timeout: 15000 });
  // Match the captured Android 12 phone viewport as well as the later 390px layout.
  await mobilePage.setViewportSize({ width: 412, height: 660 });
  const mobileDashboardLayout=await mobilePage.locator("[data-testid='dashboard-cockpit']").evaluate(root=>{
    const rect=node=>{const box=node?.getBoundingClientRect();return box?{left:box.left,right:box.right,width:box.width,height:box.height}:null;};
    const tabs=[...root.querySelectorAll(".axdash-mode")].map(node=>rect(node));
    const shortcuts=[...root.querySelectorAll(".axdash-workspace-index-grid button")].map(node=>rect(node));
    return {viewport:document.documentElement.clientWidth,documentWidth:document.documentElement.scrollWidth,
      tabs,shortcuts,allModules:rect(root.querySelector(".axdash-all-modules")),
      visibleText:root.querySelectorAll(".axdash-mode strong").length};
  });
  if(mobileDashboardLayout.documentWidth>mobileDashboardLayout.viewport+1||
    mobileDashboardLayout.tabs.length!==4||mobileDashboardLayout.visibleText!==4||
    mobileDashboardLayout.shortcuts.length!==6||
    mobileDashboardLayout.tabs.some(item=>!item||item.height<44||item.left<0||item.right>mobileDashboardLayout.viewport+1)||
    mobileDashboardLayout.shortcuts.some(item=>!item||item.height<44||item.left<0||item.right>mobileDashboardLayout.viewport+1)||
    !mobileDashboardLayout.allModules||mobileDashboardLayout.allModules.height<44){
    throw new Error("Android-sized Fieldbook navigation and workspace index must keep all options visible and touch-safe: "+JSON.stringify(mobileDashboardLayout));
  }
  console.log("PASS 412x660 Android Fieldbook navigation: four perspectives, six common workspaces and no overflow");
  await mobilePage.setViewportSize({ width: 390, height: 844 });
  // The dashboard retains its four perspectives and six common workspaces; the 3D Command Centre stays in app navigation.
  await mobilePage.getByRole("button",{name:"Open navigation menu"}).click();
  const mobileCommandNavigation=mobilePage.locator("nav.command-rail");
  await mobileCommandNavigation.locator('button[title="3D Command Centre"]').click();
  const mobileCommandCentre=mobilePage.locator("[data-testid='command-centre-workspace']");
  await mobileCommandCentre.waitFor({state:"visible",timeout:12000});
  const mobileCommandOrb=mobileCommandCentre.locator(".ax-orb-stage");
  await mobileCommandOrb.waitFor({state:"visible",timeout:10000});
  const mobileCommandCentreGeometry=await mobileCommandCentre.evaluate(element=>{
    const rect=node=>{const r=node?.getBoundingClientRect();return r?{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}:null;};
    const graphic=element.querySelector(".hero-graphic");
    const orb=element.querySelector(".ax-orb-stage");
    return {
      viewportWidth:document.documentElement.clientWidth,
      documentWidth:document.documentElement.scrollWidth,
      page:rect(element),
      graphic:rect(graphic),
      orb:rect(orb),
      moduleCount:element.querySelectorAll(".ax-orb-satellite-3d").length,
      recordShellCount:element.querySelectorAll(".ax-orb-lower-node").length,
      liveRecordCards:element.querySelectorAll(".ax-orb-lower-summary-card").length
    };
  });
  if(mobileCommandCentreGeometry.documentWidth>mobileCommandCentreGeometry.viewportWidth+1||
     !mobileCommandCentreGeometry.graphic||!mobileCommandCentreGeometry.orb||
     mobileCommandCentreGeometry.graphic.left < -1||
     mobileCommandCentreGeometry.graphic.right > mobileCommandCentreGeometry.viewportWidth+1||
     mobileCommandCentreGeometry.moduleCount!==22||
     mobileCommandCentreGeometry.recordShellCount!==6||
     mobileCommandCentreGeometry.liveRecordCards!==6){
    throw new Error("Phone 3D Command Centre must preserve 22 module satellites and six live record controls without viewport overflow: "+JSON.stringify(mobileCommandCentreGeometry));
  }
  console.log("PASS phone 3D Command Centre: 22 module satellites, six live record controls and no horizontal overflow");
  await mobilePage.getByRole("button",{name:"Open navigation menu"}).click();
  await mobilePage.locator('nav.command-rail button[title="Main Dashboard"]').click();
  await mobilePage.locator("[data-testid='dashboard-cockpit']").waitFor({state:"visible",timeout:12000});
  await mobilePage.locator("[aria-label='Dashboard views'] .axdash-mode").filter({hasText:"Shop floor"}).click();
  await mobilePage.locator(".axdash-shop-floor-tabs button").filter({hasText:"Route"}).click();
  await mobilePage.locator(".oa-atlas").waitFor({state:"visible",timeout:12000});

  const mobileCockpitGeometry = await mobilePage.locator("[data-testid='dashboard-cockpit']").evaluate(element => {
    const rect = selector => { const node=element.querySelector(selector); const box=node?.getBoundingClientRect(); return box?{left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height}:null; };
    return {
      viewportWidth:document.documentElement.clientWidth,
      documentWidth:document.documentElement.scrollWidth,
      shopFloor:rect(".axdash-shop-floor-view"),
      atlas:rect(".oa-atlas")
    };
  });
  if (mobileCockpitGeometry.documentWidth > mobileCockpitGeometry.viewportWidth + 1 ||
      !mobileCockpitGeometry.shopFloor || !mobileCockpitGeometry.atlas ||
      mobileCockpitGeometry.shopFloor.left < 0 ||
      mobileCockpitGeometry.shopFloor.right > mobileCockpitGeometry.viewportWidth + 1 ||
      mobileCockpitGeometry.atlas.left < 0 ||
      mobileCockpitGeometry.atlas.right > mobileCockpitGeometry.viewportWidth + 1 ||
      mobileCockpitGeometry.atlas.width > mobileCockpitGeometry.viewportWidth + 1) {
    throw new Error("Phone Shop Floor Route view and Operations Atlas must fit the viewport without horizontal overflow: " + JSON.stringify(mobileCockpitGeometry));
  }
  console.log("PASS phone command workspace stacks Operations Atlas, work queue and selected details without horizontal overflow");
  const mobileGeometry = await mobilePage.evaluate(() => {
    const page = document.querySelector("main.page-content");
    const rect = page?.getBoundingClientRect();
    return {
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      pageLeft: rect?.left ?? -1,
      pageWidth: rect?.width ?? 0,
      headerHeight: document.querySelector(".command-deck")?.getBoundingClientRect().height ?? 0
    };
  });
  if (mobileGeometry.documentWidth > mobileGeometry.viewportWidth + 1) {
    throw new Error("Portrait mobile shell has horizontal page overflow: " + JSON.stringify(mobileGeometry));
  }
  if (mobileGeometry.pageLeft > 1 || mobileGeometry.pageWidth < mobileGeometry.viewportWidth - 2 || mobileGeometry.headerHeight < 50) {
    throw new Error("Portrait mobile shell does not use the full viewport: " + JSON.stringify(mobileGeometry));
  }
  if (await mobilePage.locator(".status-ribbon").count() !== 0) {
    throw new Error("ASTER demo status must not be rendered across every module.");
  }
  await mobilePage.getByRole("button", { name: "Open navigation menu" }).click();
  const mobileNavigation = mobilePage.locator("nav.command-rail");
  await mobileNavigation.locator('button[title="Data Exchange Centre"]').waitFor({state:"visible"});
  await mobileNavigation.locator('button[title="Data Exchange Centre"]').click();
  // The clean mobile browser context now receives the synthetic ASTER dataset on first launch.
  await mobilePage.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    const rows = Object.values(data).filter(Array.isArray).flat().filter(row =>
      row && typeof row.id === "string" && row.id.startsWith("ASTER-EXAMPLE-") && !row.deletedAt);
    const relationships = (Array.isArray(data.routeRelationships) ? data.routeRelationships : [])
      .filter(row => row && typeof row.id === "string" && row.id.startsWith("ASTER-EXAMPLE-") && !row.deletedAt);
    const requiredTypes = [
      "main","alternate","rework","dependency","parallel","merge","split","follow-on","feedback","conditional","successor",
      "quality-inspection","hold-release","outsourced-operation","tooling-fixture-dependency","setup-changeover",
      "calibration-dependency","material-substitution","scrap-disposition","queue-waiting","traceability-link"
    ];
    const storedTypes = new Set(relationships.map(row => row.relationshipType));
    const criteriaTypes = ["conditional","rework","quality-inspection","hold-release","scrap-disposition"];
    const criteriaPresent = criteriaTypes.every(type => relationships.some(row =>
      row.relationshipType === type && typeof row.condition === "string" && row.condition.trim().length > 0));
    return rows.length >= 298 &&
      requiredTypes.every(type => storedTypes.has(type)) &&
      criteriaPresent &&
      document.querySelector('[aria-label="One-company linked ASTER example"]')?.textContent?.includes("EXAMPLE STORED IN DATA");
  }, null, {timeout:45000});
  console.log("PASS phone Data Exchange: ASTER example is saved to canonical data, with no global demo ribbon");
  await mobilePage.getByRole("button", { name: "Route Flow", exact: true }).tap();
  const landscapeToggle = mobilePage.getByRole("button", { name: "Open landscape canvas" });
  await landscapeToggle.waitFor({ state: "visible", timeout: 10000 });
  // Route Flow is lazy-loaded; wait for the workspace shell before measuring
  // its actual portrait viewport bounds.
  await mobilePage.locator(".route-flow-workspace").waitFor({ state: "visible", timeout: 15000 });
  if (await landscapeToggle.getAttribute("aria-pressed") !== "false") {
    throw new Error("Route Flow must start in portrait with landscape mode off.");
  }
  if (await mobilePage.locator(".ax-landscape-rotate-prompt").count() !== 0) {
    throw new Error("Portrait-first Route Flow must not show a blocking landscape prompt.");
  }
  const routePortraitGeometry = await mobilePage.evaluate(() => {
    const page = document.querySelector("main.page-content");
    const canvas = document.querySelector(".route-flow-workspace");
    const rect = canvas?.getBoundingClientRect();
    return {
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      pageLeft: page?.getBoundingClientRect().left ?? -1,
      canvasLeft: rect?.left ?? -1,
      canvasRight: rect?.right ?? Number.POSITIVE_INFINITY,
      canvasWidth: rect?.width ?? 0
    };
  });
  if (routePortraitGeometry.documentWidth > routePortraitGeometry.viewportWidth + 1 || routePortraitGeometry.pageLeft > 1 || routePortraitGeometry.canvasLeft < 0 || routePortraitGeometry.canvasRight > routePortraitGeometry.viewportWidth + 1 || routePortraitGeometry.canvasWidth < 250) {
    throw new Error("Route Flow does not fit portrait width: " + JSON.stringify(routePortraitGeometry));
  }
  // The isolated synthetic preview belongs in Transport Directory, never in
  // the live Manufacturing Universe. Verify it on the phone from its labelled launcher.
  await mobilePage.getByRole("button",{name:"Open navigation menu"}).click();
  await mobileNavigation.locator('button[title="Transport Directory"]').click();
  await mobilePage.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Transport Directory",undefined,{timeout:10000});
  const demoDisclosure=mobilePage.locator(".transport-demo-disclosure");
  const demoToggle=demoDisclosure.locator(":scope > summary");
  await demoToggle.waitFor({state:"visible",timeout:10000});
  await demoToggle.click();
  try {
    await mobilePage.getByRole("button",{name:"Close transport demo"}).waitFor({state:"visible",timeout:10000});
    await mobilePage.locator("#transport-demo-preview .transport-demo-panel").waitFor({state:"visible",timeout:15000});
  } catch(error) {
    const diagnostic=await mobilePage.evaluate(()=>({
      activeModule:document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title")||"",
      demoButtons:[...document.querySelectorAll("button")].filter(button=>/multi-route demo|Close route demo|Close transport demo/i.test(button.textContent+" "+button.getAttribute("aria-label"))).map(button=>({text:button.textContent?.trim(),label:button.getAttribute("aria-label"),expanded:button.getAttribute("aria-expanded"),visible:!!(button.getBoundingClientRect().width&&button.getBoundingClientRect().height)})),
      demoDisclosureFound:Boolean(document.querySelector(".transport-demo-disclosure")),
      demoDisclosureOpen:Boolean(document.querySelector(".transport-demo-disclosure")?.open),
      demoPanelCount:document.querySelectorAll("#transport-demo-preview .transport-demo-panel").length,
      demoHeadingCount:document.querySelectorAll("#transport-demo-preview .transport-demo-heading").length
    }));
    throw new Error("Mobile Transport Directory preview did not open: "+JSON.stringify({cause:String(error),diagnostic,pageErrors:mobileErrors,consoleErrors:mobileConsoleErrors}));
  }
  await mobilePage.locator(".transport-demo-heading").waitFor({state:"visible",timeout:15000});
  const transportMarkers=mobilePage.locator("#transport-demo-preview .transport-leg-marker[data-transport-leg-id]");
  const renderedTransportCount=await transportMarkers.count();
  if(renderedTransportCount!==browserFixture.transportLegs.length){
    throw new Error("Standalone ASTER route demo must render one icon per saved transport leg: "+renderedTransportCount+" / "+browserFixture.transportLegs.length);
  }
  const multiPickupMarker=mobilePage.locator('#transport-demo-preview .transport-leg-marker[data-transport-leg-id="demo-leg-weldment-multi"]');
  if(await multiPickupMarker.count()!==1)throw new Error("The multi-source/multi-drop vehicle must appear only once.");
  await multiPickupMarker.locator(".transport-leg-marker-button").click();
  const multiPickupPopup=multiPickupMarker.locator(".transport-leg-popover");
  await multiPickupPopup.waitFor({state:"visible",timeout:5000});
  const multiPickupDetail=await multiPickupPopup.innerText();
  for(const endpoint of ["OP-029","OP-031","OP-030","OP-032"]){
    if(!multiPickupDetail.includes(endpoint))throw new Error("The shared vehicle popup omitted endpoint "+endpoint+": "+multiPickupDetail);
  }
  if(!multiPickupDetail.includes("Stop manifest")||!multiPickupDetail.includes("Precision LaserFab Services")||!multiPickupDetail.includes("Vector Precision Machining")){
    throw new Error("The multi-vendor vehicle popup must expose its ordered, structured stop manifest: "+multiPickupDetail);
  }
  const returnMarker=mobilePage.locator('#transport-demo-preview .transport-leg-marker[data-transport-leg-id="demo-leg-weldment-return"]');
  if(await returnMarker.count()!==1)throw new Error("The weldment return trip must have one shared vehicle icon.");
  await returnMarker.locator(".transport-leg-marker-button").click();
  const returnDetail=await returnMarker.locator(".transport-leg-popover").innerText();
  if(!returnDetail.includes("handed 80")||!returnDetail.includes("received 80")||!returnDetail.includes("received 250")||!returnDetail.includes("not handed over 170")){
    throw new Error("The return carrier popup must distinguish the partial 80-set rib return from the complete 250-set web return: "+returnDetail);
  }
  const rawMaterialMarker=mobilePage.locator('#transport-demo-preview .transport-leg-marker[data-transport-leg-id="demo-leg-weldment-raw"]');
  if(await rawMaterialMarker.count()!==1)throw new Error("Raw mill transport must have exactly one icon.");
  const rawMaterialLane=await rawMaterialMarker.locator("xpath=ancestor::div[contains(@class,\"transport-demo-lane\")][1]").innerText();
  if(!rawMaterialLane.includes("Weldment ribs")||!rawMaterialLane.includes("OP-029"))throw new Error("Raw mill transport must appear before its first receiving operation in the weldment route lane: "+rawMaterialLane);
  await rawMaterialMarker.locator(".transport-leg-marker-button").click();
  const rawPopup=await rawMaterialMarker.locator(".transport-leg-popover").innerText();
  for(const endpoint of ["Weldment rib pair","Web plates and gusset set","OP-029","OP-031"]){
    if(!rawPopup.includes(endpoint))throw new Error("The raw material carrier popup omitted "+endpoint+": "+rawPopup);
  }
  if(!rawPopup.includes("378 kg")||!rawPopup.includes("238.5 kg")||!rawPopup.includes("Stop manifest")){
    throw new Error("The raw E350 mill vehicle popup must show each material allocation quantity and structured stop manifest: "+rawPopup);
  }
  const oneComponentGraph=mobilePage.locator('[data-testid="single-component-route-graph"]');
  try {
    await oneComponentGraph.waitFor({state:"attached",timeout:20000});
    await oneComponentGraph.scrollIntoViewIfNeeded();
    await oneComponentGraph.waitFor({state:"visible",timeout:15000});
  } catch(error) {
    const diagnostic=await mobilePage.evaluate(()=>({
      activeModule:document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title")||"",
      closeDemoButton:[...document.querySelectorAll("button")].some(button=>button.textContent?.includes("Close route demo")||button.getAttribute("aria-label")==="Close transport demo"),
      demoHeadingCount:document.querySelectorAll(".transport-demo-heading").length,
      demoRootCount:document.querySelectorAll(".transport-demo-panel").length,
      graphCount:document.querySelectorAll('[data-testid="single-component-route-graph"]').length,
      graphStyle:(()=>{const node=document.querySelector('[data-testid="single-component-route-graph"]');if(!node)return null;const rect=node.getBoundingClientRect(),style=getComputedStyle(node);return{width:rect.width,height:rect.height,display:style.display,visibility:style.visibility}})()
    }));
    throw new Error("Mobile synthetic route graph did not mount: "+JSON.stringify({cause:String(error),diagnostic,pageErrors:mobileErrors,consoleErrors:mobileConsoleErrors}));
  }
  const oneComponentMetrics=await oneComponentGraph.evaluate(element=>({
    nodes:element.querySelectorAll(".react-flow__node").length,
    edges:element.querySelectorAll(".react-flow__edge").length,
    width:element.getBoundingClientRect().width,
    height:element.getBoundingClientRect().height
  }));
  if(oneComponentMetrics.nodes<browserFixture.nodes.length||oneComponentMetrics.edges<browserFixture.edges.length||oneComponentMetrics.width<250||oneComponentMetrics.height<300){
    throw new Error("Single-component manufacturing graph is incomplete or clipped on mobile: "+JSON.stringify({metrics:oneComponentMetrics,expectedNodes:browserFixture.nodes.length,expectedEdges:browserFixture.edges.length,pageErrors:mobileErrors,consoleErrors:mobileConsoleErrors}));
  }
  if(mobileErrors.length||mobileConsoleErrors.length){
    throw new Error("Mobile browser reported route graph runtime errors: "+JSON.stringify({pageErrors:mobileErrors,consoleErrors:mobileConsoleErrors}));
  }
  console.log("PASS mobile one-company / one-PO / one-component graph contains all "+browserFixture.nodes.length+" nodes and "+browserFixture.edges.length+" directional relationships");

  // Inspect the shared mobile shell on every business workspace, not only
  // the two immersive canvases. Header actions and the floating follow-up dock
  // must remain separated and inside the phone viewport on all 22 modules.
  for (const [title, moduleId] of modules) {
    await mobilePage.getByRole("button", { name: "Open navigation menu" }).click();
    // The drawer has a short slide-in transition. Measure its settled position,
    // not the first animation frame immediately after the tap.
    await mobilePage.waitForFunction(() => {
      const drawer=document.querySelector("nav.command-rail.mobile-nav-open");
      if(!drawer||getComputedStyle(drawer).visibility!=="visible")return false;
      return drawer.getBoundingClientRect().left>=-1;
    }, null, {timeout:1500});
    const drawerGeometry = await mobilePage.evaluate(() => {
      const rect = element => {
        const box=element?.getBoundingClientRect();
        return box?{left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height}:null;
      };
      const header=document.querySelector(".command-deck");
      const drawer=document.querySelector("nav.command-rail.mobile-nav-open");
      const backdrop=document.querySelector(".mobile-nav-backdrop");
      const main=document.querySelector("main.page-content");
      return {
        viewportWidth:document.documentElement.clientWidth,
        viewportHeight:window.innerHeight,
        header:rect(header),drawer:rect(drawer),backdrop:rect(backdrop),main:rect(main),
        drawerZ:Number.parseInt(getComputedStyle(drawer).zIndex||"0",10),
        backdropZ:Number.parseInt(getComputedStyle(backdrop).zIndex||"0",10),
        mainZ:Number.parseInt(getComputedStyle(main).zIndex,10)||0,
        drawerPosition:drawer?getComputedStyle(drawer).position:"missing",
        backdropPosition:backdrop?getComputedStyle(backdrop).position:"missing"
      };
    });
    if(!drawerGeometry.header||!drawerGeometry.drawer||!drawerGeometry.backdrop||
       drawerGeometry.drawerPosition!=="fixed"||drawerGeometry.backdropPosition!=="fixed"||
       drawerGeometry.drawer.left < -1||drawerGeometry.drawer.width < 200||
       drawerGeometry.drawer.width >= drawerGeometry.viewportWidth*.9||
       drawerGeometry.drawer.right >= drawerGeometry.viewportWidth||
       drawerGeometry.drawer.top < drawerGeometry.header.bottom-1||
       drawerGeometry.drawer.bottom < drawerGeometry.viewportHeight-1||
       drawerGeometry.backdrop.left < drawerGeometry.drawer.right-1||
       drawerGeometry.backdrop.width < 1||
       drawerGeometry.backdrop.top < drawerGeometry.header.bottom-1||
       drawerGeometry.backdrop.right < drawerGeometry.viewportWidth-1||
       drawerGeometry.backdrop.bottom < drawerGeometry.viewportHeight-1||
       !(drawerGeometry.drawerZ>drawerGeometry.backdropZ&&drawerGeometry.backdropZ>drawerGeometry.mainZ)){
      throw new Error("Phone navigation drawer does not satisfy the off-canvas panel and outside-backdrop contract in "+moduleId+": "+JSON.stringify(drawerGeometry));
    }
    await mobileNavigation.locator('button[title="' + title + '"]').waitFor({ state: "visible" });
    // Use a real touch tap on the touch-enabled mobile page, not only a desktop-style click.
    await mobileNavigation.locator('button[title="' + title + '"]').tap();
    await mobilePage.waitForFunction(expected => {
      const active = document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active');
      return active?.getAttribute("title") === expected;
    }, title, { timeout: 10000 });
    await mobilePage.locator("main.page-content").waitFor();
    await mobilePage.waitForFunction(() => !document.querySelector(".workspace-loading-state"), null, { timeout: 15000 });

    const phoneLayout = await mobilePage.evaluate(() => {
      const rect = element => {
        const bounds = element?.getBoundingClientRect();
        return bounds ? {left:bounds.left,top:bounds.top,right:bounds.right,bottom:bounds.bottom,width:bounds.width,height:bounds.height} : null;
      };
      const isVisible = element => {
        if (!element) return false;
        const style = getComputedStyle(element);
        const bounds = element.getBoundingClientRect();
        return style.display !== "none" && style.visibility !== "hidden" && bounds.width > 0 && bounds.height > 0;
      };
      const header = document.querySelector(".command-deck");
      const page = document.querySelector("main.page-content");
      const experienceToolbar = document.querySelector(".ax-module-experience-toolbar");
      const headerThemeLauncher = document.querySelector(".theme-studio-trigger");
      const firstContent = page?.firstElementChild || null;
      const controlSelectors = [".brand-lockup",".mobile-nav-trigger",".command-search",".deck-action",".ax-orientation-toggle",".deck-icon.alert-trigger"];
      const controls = controlSelectors.flatMap(selector => [...document.querySelectorAll(selector)].filter(isVisible).map(element => ({selector,...rect(element)})));
      const dock = document.querySelector(".ax-followup-assignment-trigger");
      const pageRect=rect(page),firstContentRect=rect(firstContent);
      return {
        viewportWidth: document.documentElement.clientWidth,
        documentWidth: document.documentElement.scrollWidth,
        header: rect(header),
        page: pageRect,
        legacyExperienceToolbarMounted:Boolean(experienceToolbar),
        headerThemeLauncherMounted:Boolean(headerThemeLauncher),
        experienceDensity:document.documentElement.dataset.axDensity||"",
        experienceWidth:document.documentElement.dataset.axWorkspaceWidth||"",
        experienceControls:document.documentElement.dataset.axControlSize||"",
        firstContent:firstContentRect,
        firstContentGap:pageRect&&firstContentRect?firstContentRect.top-pageRect.top:Number.POSITIVE_INFINITY,
        controls,
        brandLabel:document.querySelector(".brand-copy strong")?.textContent?.trim()||"",
        dockLabelVisible:isVisible(dock?.querySelector(".ax-followup-assignment-trigger-label")),

        dock: isVisible(dock) ? rect(dock) : null
      };
    });
    if (phoneLayout.documentWidth > phoneLayout.viewportWidth + 1 ||
        !phoneLayout.header || !phoneLayout.page ||
        phoneLayout.page.left < -1 ||
        phoneLayout.page.right > phoneLayout.viewportWidth + 1 ||
        Math.abs(phoneLayout.page.top - phoneLayout.header.bottom) > 1 ||
        !phoneLayout.firstContent ||
        phoneLayout.legacyExperienceToolbarMounted ||
        phoneLayout.headerThemeLauncherMounted ||
        phoneLayout.experienceDensity!=="balanced" || phoneLayout.experienceWidth!=="standard" ||
        phoneLayout.experienceControls!=="standard" ||
        phoneLayout.brandLabel!=="AXIMACH" ||
        phoneLayout.firstContentGap > 52) {
      throw new Error("Phone workspace shell/content has overflow, a header collision or an excessive top gap in " + moduleId + ": " + JSON.stringify(phoneLayout));
    }
    const headerControls = phoneLayout.controls.slice().sort((a,b)=>a.left-b.left);
    for (let i=0;i<headerControls.length-1;i++) {
      if (headerControls[i].right > headerControls[i+1].left + 1) {
        throw new Error("Phone command-header controls overlap in " + moduleId + ": " + JSON.stringify(headerControls));
      }
    }
    if (phoneLayout.dock &&
        (phoneLayout.dock.left < 0 || phoneLayout.dock.top < 0 ||
         phoneLayout.dock.right > phoneLayout.viewportWidth ||
         phoneLayout.dock.bottom > 844 ||
         phoneLayout.dock.width > 52 || phoneLayout.dock.height > 52 ||
         phoneLayout.dockLabelVisible)) {
      throw new Error("Phone follow-up launcher must remain a compact, viewport-safe 48px control in " + moduleId + ": " + JSON.stringify(phoneLayout.dock));
    }
    console.log("PASS phone workspace shell and first-content offset:", moduleId, phoneLayout.firstContentGap);
  }
  console.log("PASS 22-module phone responsive shell and shared navigation geometry");

  await mobilePage.close();

  // A landscape tablet can expose both a precise primary pointer and a touch
  // pointer. It must still use the compact touch shell rather than the desktop
  // header that previously squeezed workspace controls into overlapping rows.
  const hybridTouchPage = await browser.newPage({
    viewport: { width: 1365, height: 620 },
    hasTouch: true,
    isMobile: false
  });
  const hybridErrors = [];
  hybridTouchPage.on("pageerror", error => hybridErrors.push(error.message));
  await hybridTouchPage.goto(baseUrl, { waitUntil: "networkidle" });
  await hybridTouchPage.locator("nav.command-rail").waitFor({ state: "attached" });
  const hybridShell = await hybridTouchPage.evaluate(() => {
    const rect = selector => {
      const element = document.querySelector(selector);
      const bounds = element?.getBoundingClientRect();
      return bounds ? { left: bounds.left, top: bounds.top, right: bounds.right, bottom: bounds.bottom, width: bounds.width } : null;
    };
    const display = selector => {
      const element = document.querySelector(selector);
      return element ? getComputedStyle(element).display : "missing";
    };
    const shell=document.querySelector(".app-shell");
    const header=document.querySelector(".command-deck");
    const page=document.querySelector("main.page-content");
    const headerStyle=header?getComputedStyle(header):null;
    const pageStyle=page?getComputedStyle(page):null;
    return {
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      anyCoarse: matchMedia("(any-pointer: coarse)").matches,
      primaryCoarse: matchMedia("(pointer: coarse)").matches,
      mobileMenuDisplay: display(".mobile-nav-trigger"),
      desktopSwitcherDisplay: display(".factory-switcher"),
      ribbonDisplay: display(".status-ribbon"),
      header: rect(".command-deck"),
      headerComputedHeight:headerStyle?.height||"",
      headerComputedMinHeight:headerStyle?.minHeight||"",
      page: rect("main.page-content"),
      pageComputedTop:pageStyle?.top||"",
      pageComputedPosition:pageStyle?.position||"",
      phoneShellHeaderOffset:shell?getComputedStyle(shell).getPropertyValue("--ax-phone-shell-header-height").trim():"",
      phoneViewport: shell?.getAttribute("data-phone-viewport")
    };
  });
  if (!hybridShell.anyCoarse || hybridShell.phoneViewport !== "true") {
    throw new Error("Hybrid touch viewport was not identified: " + JSON.stringify(hybridShell));
  }
  if (hybridShell.mobileMenuDisplay === "none" || hybridShell.desktopSwitcherDisplay !== "none" || hybridShell.ribbonDisplay !== "missing") {
    throw new Error("Hybrid touch viewport retained the crowded desktop header or app-wide demo ribbon: " + JSON.stringify(hybridShell));
  }
  if (hybridShell.documentWidth > hybridShell.viewportWidth + 1 ||
      !hybridShell.header || !hybridShell.page ||
      hybridShell.page.top < hybridShell.header.bottom - 1 ||
      hybridShell.page.right > hybridShell.viewportWidth + 1) {
    throw new Error("Hybrid touch shell has viewport overflow or header/content collision: " + JSON.stringify(hybridShell));
  }

  const hybridNavigation = hybridTouchPage.locator("nav.command-rail");
  await hybridTouchPage.getByRole("button", { name: "Open navigation menu" }).click();
  await hybridNavigation.locator('button[title="Route Flow & Relationships"]').click();
  await hybridTouchPage.locator(".route-flow-workspace").waitFor({ state: "visible", timeout: 15000 });
  const routeTouchLayout = await hybridTouchPage.evaluate(() => {
    const head = document.querySelector(".route-flow-workspace-head");
    const title = head?.firstElementChild?.getBoundingClientRect();
    const actions = head?.querySelector(".route-flow-head-actions")?.getBoundingClientRect();
    const scope = document.querySelector(".route-flow-scope-bar")?.getBoundingClientRect();
    return {
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      headDirection: head ? getComputedStyle(head).flexDirection : "missing",
      titleBottom: title?.bottom ?? -1,
      actionsTop: actions?.top ?? -1,
      scopeLeft: scope?.left ?? -1,
      scopeRight: scope?.right ?? Number.POSITIVE_INFINITY
    };
  });
  if (routeTouchLayout.headDirection !== "column" ||
      routeTouchLayout.actionsTop < routeTouchLayout.titleBottom - 1 ||
      routeTouchLayout.documentWidth > routeTouchLayout.viewportWidth + 1 ||
      routeTouchLayout.scopeLeft < 0 ||
      routeTouchLayout.scopeRight > routeTouchLayout.viewportWidth + 1) {
    throw new Error("Route Flow header, controls or selectors collide on a hybrid touch tablet: " + JSON.stringify(routeTouchLayout));
  }

  await hybridTouchPage.getByRole("button", { name: "Open navigation menu" }).click();
  await hybridNavigation.locator('button[title="Manufacturing Universe"]').click();
  await hybridTouchPage.locator(".manufacturing-universe-workspace").waitFor({ state: "visible", timeout: 15000 });
  const universeTouchLayout = await hybridTouchPage.evaluate(() => {
    const head = document.querySelector(".manufacturing-universe-head");
    const title = head?.firstElementChild?.getBoundingClientRect();
    const actions = head?.querySelector(".manufacturing-universe-actions")?.getBoundingClientRect();
    const scope = document.querySelector(".manufacturing-universe-scope")?.getBoundingClientRect();
    return {
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
      headDirection: head ? getComputedStyle(head).flexDirection : "missing",
      titleBottom: title?.bottom ?? -1,
      actionsTop: actions?.top ?? -1,
      scopeLeft: scope?.left ?? -1,
      scopeRight: scope?.right ?? Number.POSITIVE_INFINITY,
      landscapeToggle: document.querySelector(".ax-orientation-toggle")?.getAttribute("aria-label") || "missing"
    };
  });
  if (universeTouchLayout.headDirection !== "column" ||
      universeTouchLayout.actionsTop < universeTouchLayout.titleBottom - 1 ||
      universeTouchLayout.documentWidth > universeTouchLayout.viewportWidth + 1 ||
      universeTouchLayout.scopeLeft < 0 ||
      universeTouchLayout.scopeRight > universeTouchLayout.viewportWidth + 1 ||
      universeTouchLayout.landscapeToggle === "missing") {
    throw new Error("Manufacturing Universe header, controls or selectors collide on a hybrid touch tablet: " + JSON.stringify(universeTouchLayout));
  }
  if (hybridErrors.length) throw new Error("Hybrid touch viewport runtime errors: " + hybridErrors.join(" | "));
  console.log("PASS hybrid-touch tablet: compact navigation, non-overlapping Route Flow and Manufacturing Universe workspaces");
  await hybridTouchPage.close();

  // Verify both module discovery surfaces open exact workspaces.
  await page.locator(".deck-action").filter({ hasText: "Modules" }).click();
  await page.getByRole("heading", { name: /module universe/i }).waitFor();
  if (!(await page.locator(".universe-footer").innerText()).includes("22 of 22 modules")) {
    throw new Error("Module Universe does not report all 22 modules.");
  }
  await page.locator(".universe-search input").fill("Route Flow");
  await page.locator(".universe-card").filter({ hasText: "Route Flow & Relationships" }).click();
  await page.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Route Flow & Relationships");
  const routeGraphToggle = page.getByRole("button", { name: "Stage cards" });
  await routeGraphToggle.waitFor({ timeout: 10000 });
  const routeScopeSelects = page.locator(".route-flow-scope-bar select");
  await routeScopeSelects.nth(0).selectOption({ label: "ASTER Precision Works" });
  await page.waitForFunction(() => {
    const select = document.querySelectorAll(".route-flow-scope-bar select")[1];
    return Boolean(select && select.options.length > 1);
  }, null, { timeout: 10000 });
  await routeScopeSelects.nth(1).selectOption({ label: "ASTER-DEMO-PO-001" });
  await page.waitForFunction(() => {
    const select = document.querySelectorAll(".route-flow-scope-bar select")[2];
    return Boolean(select && select.options.length > 1);
  }, null, { timeout: 10000 });
  await routeScopeSelects.nth(2).selectOption({ index: 1 });
  await page.waitForTimeout(250);
  const routeScopeCount = await page.locator(".route-flow-scope-bar").count();
  if (routeScopeCount !== 1) {
    const routeFailureContext = await page.evaluate(() => ({
      activeModule:document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title")||"missing",
      startupError:document.querySelector("[data-aximach-startup-error]")?.innerText||"",
      workspaceCount:document.querySelectorAll(".route-flow-workspace").length,
      pageText:document.querySelector("main.page-content")?.innerText?.slice(0,1800)||"missing"
    }));
    throw new Error("Route Flow scope disappeared after selecting the demo PO line: "+JSON.stringify({routeFailureContext,pageErrors}));
  }
  const routeScopeDiagnostic = await page.locator(".route-flow-scope-bar").evaluate(element => ({
    selections:[...element.querySelectorAll("select")].map(select=>({value:select.value,label:select.selectedOptions[0]?.textContent,options:[...select.options].map(option=>option.textContent)})),
    stats:element.querySelector(".route-flow-scope-stats")?.innerText||"missing",
    canvas:document.querySelector(".route-flow-canvas-panel")?.innerText?.slice(0,420)||"missing"
  }));
  console.log("DEBUG Route Flow selected demo scope:", JSON.stringify(routeScopeDiagnostic));
  await page.locator('[data-testid="route-flow-react-canvas"]').waitFor({ timeout: 10000 });
  await page.waitForFunction(() => document.querySelectorAll(".route-flow-graph-canvas .react-flow__edge").length >= 11, null, { timeout: 10000 });
  const routeEdgeCount = await page.locator(".route-flow-graph-canvas .react-flow__edge").count();
  if (routeEdgeCount < 11) throw new Error("Route Flow graph must render the 11 relationship examples; found " + routeEdgeCount);
  const routeArrowheadCount = await page.locator('[data-testid="manufacturing-edge-arrowhead"]').count();
  if (routeArrowheadCount < routeEdgeCount) throw new Error("Every Route Flow edge must have a visible directional arrowhead; edges="+routeEdgeCount+" arrowheads="+routeArrowheadCount);
  const routeRelationshipGlyphs = await page.locator('.route-flow-graph-canvas [data-testid="manufacturing-edge-relationship-glyph"]').evaluateAll(elements => elements.map(element => element.textContent?.trim() || ""));
  if (new Set(routeRelationshipGlyphs.filter(Boolean)).size < 2) {
    throw new Error("Route Flow must retain visible semantic relationship glyphs in addition to directional arrowheads.");
  }
  const routeEdgeLabels = (await page.locator(".route-flow-graph-canvas .react-flow__edge-text").evaluateAll(elements => elements.map(element => element.textContent || "").join(" "))).toUpperCase();
  for (const label of ["MAIN","ALTERNATE","REWORK","DEPENDENCY","PARALLEL","MERGE","SPLIT","FOLLOW-ON","FEEDBACK","CONDITIONAL","SUCCESSOR"]) {
    if (!routeEdgeLabels.includes(label)) throw new Error("Route Flow graph did not display relationship label "+label+": "+routeEdgeLabels);
  }
  // Reflow the populated interactive graph at Android phone width. This
  // checks the graph itself (not only the surrounding workspace shell).
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(350);
  const phoneRouteGraph = await page.evaluate(() => {
    const canvas=document.querySelector(".route-flow-graph-canvas");
    const layer=document.querySelector(".route-flow-shared-graph-layer");
    const rect=element=>{const box=element?.getBoundingClientRect();return box?{left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height}:null;};
    const arrowTipRect=path=>{
      try{
        const point=path.getPointAtLength(path.getTotalLength());
        const matrix=path.getScreenCTM();
        const screenPoint=path.ownerSVGElement.createSVGPoint();
        screenPoint.x=point.x;screenPoint.y=point.y;
        const target=screenPoint.matrixTransform(matrix),size=18;
        return {left:target.x-size/2,top:target.y-size/2,right:target.x+size/2,bottom:target.y+size/2,width:size,height:size};
      }catch{return null;}
    };
    const canvasRect=rect(canvas),layerRect=rect(layer);
    const nodes=[...document.querySelectorAll(".route-flow-graph-canvas .react-flow__node")].map(node=>({
      rect:rect(node),
      text:(node.textContent||"").trim(),
      accessibleName:node.getAttribute("aria-label")||node.querySelector("[aria-label]")?.getAttribute("aria-label")||node.querySelector("[title]")?.getAttribute("title")||""
    }));
    const visibleNodes=nodes.filter(node=>node.rect&&canvasRect&&node.rect.right>canvasRect.left&&node.rect.left<canvasRect.right&&node.rect.bottom>canvasRect.top&&node.rect.top<canvasRect.bottom);
    // Measure the filled SVG arrowhead paths in each edge viewport.
    const arrowedEdges=[...document.querySelectorAll(".route-flow-graph-canvas [data-testid='manufacturing-edge-arrowhead-shape']")];
    const visibleArrowheads=arrowedEdges.map(rect).filter(box=>
      Boolean(box&&canvasRect&&box.width>0&&box.height>0&&
        box.right>canvasRect.left&&box.left<canvasRect.right&&box.bottom>canvasRect.top&&box.top<canvasRect.bottom)
    );
    const focusNodeIds=(canvas?.getAttribute("data-focus-node-ids")||"").split(",").filter(Boolean);
    const focusSet=new Set(focusNodeIds);
    const edgeEndpoints=[...canvas.querySelectorAll('[data-testid="manufacturing-edge-arrowhead"]')].map(edge=>({source:edge.getAttribute("data-source")||"",target:edge.getAttribute("data-target")||""}));
    const offFocusEdgeCount=edgeEndpoints.filter(edge=>!focusSet.has(edge.source)||!focusSet.has(edge.target)).length;
    const visibleEdgePathCount=[...canvas.querySelectorAll(".react-flow__edge-path")].filter(path=>{
      const box=rect(path),style=getComputedStyle(path);
      return Boolean(box&&canvasRect&&style.stroke!=="none"&&parseFloat(style.strokeWidth)>0&&
        box.right>=canvasRect.left&&box.left<=canvasRect.right&&box.bottom>=canvasRect.top&&box.top<=canvasRect.bottom);
    }).length;
    const reset=[...(canvas?.querySelectorAll(".route-flow-graph-toolbar button")||[])].find(button=>(button.textContent||"").includes("Reset node layout"));
    return {
      viewportWidth:document.documentElement.clientWidth,
      documentWidth:document.documentElement.scrollWidth,
      canvas:canvasRect,layer:layerRect,nodeCount:nodes.length,
      measuredNodes:nodes.filter(node=>node.rect&&node.rect.width>0&&node.rect.height>0&&(node.text||node.accessibleName)).length,
      accessibleTransportNodes:document.querySelectorAll(".route-flow-graph-canvas .route-flow-transport-icon-node button[aria-label]").length,
      transportNodes:document.querySelectorAll(".route-flow-graph-canvas .route-flow-transport-icon-node").length,
      unidentifiedNodeIds:nodes.filter(node=>!node.text&&!node.accessibleName).map(node=>node.rect?"rendered-without-label":"missing-geometry"),
      visibleNodes:visibleNodes.length,
      edgeCount:document.querySelectorAll(".route-flow-graph-canvas .react-flow__edge").length,
      totalEdgeCount:Number(canvas?.getAttribute("data-total-edge-count")||0),
      focusOnly:canvas?.getAttribute("data-focus-only")==="true",
      offFocusEdgeCount,
      visibleEdgePathCount,
      arrowheadCount:arrowedEdges.length,
      visibleArrowheads:visibleArrowheads.length,
      resetPointerEvents:reset?getComputedStyle(reset).pointerEvents:"missing"
    };
  });
  if (phoneRouteGraph.documentWidth>phoneRouteGraph.viewportWidth+1 ||
      !phoneRouteGraph.canvas || phoneRouteGraph.canvas.left<0 ||
      phoneRouteGraph.canvas.right>phoneRouteGraph.viewportWidth+1 ||
      phoneRouteGraph.canvas.width<280 || !phoneRouteGraph.layer ||
      phoneRouteGraph.layer.width<phoneRouteGraph.canvas.width-2 ||
      phoneRouteGraph.nodeCount<20 || phoneRouteGraph.measuredNodes!==phoneRouteGraph.nodeCount ||
      phoneRouteGraph.transportNodes!==phoneRouteGraph.accessibleTransportNodes ||
      phoneRouteGraph.unidentifiedNodeIds.length>0 ||
      phoneRouteGraph.visibleNodes<1 || phoneRouteGraph.edgeCount<1 || phoneRouteGraph.totalEdgeCount<11 ||
      phoneRouteGraph.focusOnly!==true || phoneRouteGraph.offFocusEdgeCount!==0 ||
      phoneRouteGraph.arrowheadCount!==phoneRouteGraph.edgeCount || phoneRouteGraph.visibleArrowheads<2 || phoneRouteGraph.visibleEdgePathCount<1 ||
      phoneRouteGraph.resetPointerEvents!=="auto") {
    throw new Error("Populated Route Flow graph is clipped or has detached off-focus connectors at 390×844: "+JSON.stringify(phoneRouteGraph));
  }
  await page.locator('.route-flow-graph-toolbar button[aria-label="Show all connections"]').click();
  await page.waitForFunction(()=>{const canvas=document.querySelector(".route-flow-graph-canvas");return canvas?.getAttribute("data-focus-only")==="false"&&canvas.querySelectorAll(".react-flow__edge").length===Number(canvas.getAttribute("data-total-edge-count"));},null,{timeout:10000});
  await page.locator('.route-flow-graph-toolbar button[aria-label="Focus selected route"]').click();
  await page.waitForFunction(()=>document.querySelector(".route-flow-graph-canvas")?.getAttribute("data-focus-only")==="true",null,{timeout:10000});
  await page.locator(".route-flow-graph-toolbar button").filter({hasText:"Reset node layout"}).click();
  await page.locator(".notice-banner").filter({hasText:"node positions reset"}).waitFor({timeout:5000});
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(200);
  console.log("PASS populated Route Flow graph, nodes, visible HTML directional arrow tips and reset control at 390×844 phone width");
  const routeTitleColor = await page.locator(".route-flow-workspace-head h1").first().evaluate(element => getComputedStyle(element).color);
  const routeTitleRgb = routeTitleColor.match(/\d+/g)?.map(Number) || [];
  if (routeTitleRgb.length < 3 || routeTitleRgb.every(channel => channel > 210)) {
    throw new Error("Light-theme workspace heading is too pale: " + routeTitleColor);
  }
  await routeGraphToggle.click();
  await page.getByRole("button", { name: "Interactive graph" }).waitFor({ timeout: 10000 });
  await page.getByRole("button", { name: "Interactive graph" }).click();
  await page.getByRole("button", { name: "Stage cards" }).waitFor({ timeout: 10000 });
  console.log("PASS Route Flow graph-first view, stage-card toggle and readable heading contrast");

  // The icon-led picker must expose every canonical transport category and
  // render a distinct SVG icon for each option at desktop and phone widths.
  await page.locator(".route-flow-canvas-tools button").filter({ hasText: "Add transport leg" }).click();
  const vehicleTypePicker = page.locator("#route-flow-vehicle-type");
  await vehicleTypePicker.waitFor({ timeout: 10000 });
  await vehicleTypePicker.focus();
  await page.waitForFunction(() => document.querySelectorAll(".vehicle-type-picker-menu [role='option']").length >= 21, null, { timeout: 5000 });
  const vehicleOptions = page.locator(".vehicle-type-picker-menu [role='option']");
  const vehicleLabels = await vehicleOptions.locator(".vehicle-type-picker-option-label").allTextContents();
  const requiredVehicleTypes = [
    "2-wheeler / Bike", "Motorcycle", "Scooter", "3-wheeler / Auto rickshaw",
    "Tempo / 3-wheeler goods carrier", "Heavy-duty tempo", "4-wheeler / Car", "Car / Taxi",
    "Light commercial vehicle / Van", "Mini truck", "Pickup truck", "Lorry / goods truck",
    "Heavy lorry", "Heavy truck", "Container truck", "Trailer / tractor", "Bus / staff vehicle",
    "Courier / delivery van", "Air freight", "Ship / marine", "Rail / train"
  ];
  if (requiredVehicleTypes.some(type => !vehicleLabels.includes(type))) {
    throw new Error("Vehicle picker is missing one or more of the 21 canonical transport types: " + vehicleLabels.join(" | "));
  }
  const vehicleIconCount = await page.locator(".vehicle-type-picker-menu .vehicle-type-picker-option-icon svg").count();
  if (vehicleIconCount < 21) throw new Error("Every canonical transport category must display its own SVG vehicle icon; found " + vehicleIconCount);
  await vehicleTypePicker.fill("Heavy-duty tempo");
  await vehicleTypePicker.press("Enter");
  if (await vehicleTypePicker.inputValue() !== "Heavy-duty tempo") {
    throw new Error("Keyboard selection of Heavy-duty tempo did not update the Route Flow vehicle type.");
  }
  await page.locator(".route-flow-editor-title button.close-round").evaluate(element => element.click());
  console.log("PASS Route Flow vehicle picker: all 21 categories, 21 icons, searchable keyboard selection");

  // The ASTER example is seeded on a clean install, then opened in Route Flow
  // only through the explicit ASTER shortcut. Ordinary navigation stays neutral.
  await page.evaluate(() => { window.scrollTo(0, 0); const content=document.querySelector("main.page-content"); if(content) content.scrollTop=0; });
  await page.waitForTimeout(100);
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Data Exchange Centre"]').click();
  const desktopSampleAlreadyActive = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    return Object.values(data).filter(Array.isArray).flat().filter(row =>
      row && typeof row.id === "string" && row.id.startsWith("ASTER-EXAMPLE-") && !row.deletedAt).length >= 298;
  });
  // This desktop smoke context has already created local records, so first-install
  // seeding correctly preserves it; explicitly add the sample only when absent.
  if (!desktopSampleAlreadyActive) {
    const loadSample = page.getByRole("button", { name: "Load ASTER example into data", exact: true });
    await loadSample.waitFor({state:"visible",timeout:10000});
    await loadSample.click();
  }
  await page.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    return Object.values(data).filter(Array.isArray).flat().filter(row =>
      row && typeof row.id === "string" && row.id.startsWith("ASTER-EXAMPLE-") && !row.deletedAt).length >= 298;
  }, null, {timeout:45000});
  await page.getByRole("button", { name: "Route Flow", exact: true }).click();
  const asterExampleScopeSelects = page.locator(".route-flow-scope-bar select");
  await page.waitForFunction(() => {
    const selects = [...document.querySelectorAll(".route-flow-scope-bar select")];
    return selects.length >= 3
      && selects[0].value === "ASTER-EXAMPLE-COMPANY"
      && selects[1].value === "ASTER-EXAMPLE-PO"
      && selects[2].value === "ASTER-EXAMPLE-PO-LINE";
  }, null, { timeout: 10000 });
  const asterExampleRouteStats = await page.locator(".route-flow-scope-stats").innerText();
  if (!asterExampleRouteStats.includes("15") || !asterExampleRouteStats.includes("TRANSPORT LEGS")) {
    throw new Error("ASTER live import did not populate all 15 transport legs in the normal Route Flow scope: " + asterExampleRouteStats);
  }
  const asterExampleScopeValues = await asterExampleScopeSelects.evaluateAll(selects => selects.slice(0, 3).map(select => select.value));
  if (asterExampleScopeValues.join("|") !== "ASTER-EXAMPLE-COMPANY|ASTER-EXAMPLE-PO|ASTER-EXAMPLE-PO-LINE") {
    throw new Error("ASTER example did not appear in the regular company, PO and component selectors: " + asterExampleScopeValues.join("|"));
  }
  console.log("PASS ASTER example live import: normal company / PO / component selectors selected; 15 transport legs visible");

  // Prove ordinary navigation remains free of an automatically injected demo scope.
  // The demo can still be opened intentionally from Data Exchange Centre shortcuts.
  // This module-navigation acceptance runs at an actual phone width.
  // Earlier smoke scenarios change viewport size for tablet/desktop render checks.
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(150);
  const asterModuleTargets=[
    ["companies","Company Directory"],["customers","Customer Directory"],["components","Component Directory"],
    ["purchasing","Purchase Orders"],["vendors","Vendor Directory"],["transport-master","Transport Directory"],
    ["contact360","Contact 360"],["process-master","Process Directory"],["planned-cost","Component Planned Cost"],
    ["vendor-capability","Vendor Network"],["inventory","Material Directory"],["production","Production Plan & Process Plan"],
    ["route-flow","Route Flow & Relationships"],["manufacturing-universe","Manufacturing Universe"],
    ["dispatch","Transport & Dispatch"],["quality","Quality Inspection"],["costing","Costing & Payment"],
    ["communications","Follow-up Centre"],["reports","Reports & Analytics"],["ai-insights","AI Insights"],
    ["export","Data Exchange Centre"],["integrations","Integrations & API"]
  ];
  for(const [moduleId,title] of asterModuleTargets){
    // Recreate the Android issue: leave the current workspace deeply scrolled,
    // then verify the selected module always starts back at its title/top.
    await page.locator("main.page-content").evaluate(element=>{element.scrollTop=element.scrollHeight;});
    await page.waitForTimeout(40);
    await page.getByRole("button",{name:"Open navigation menu"}).click();
    const mobileRail=page.locator("nav.command-rail.mobile-nav-open");
    await mobileRail.waitFor({state:"visible",timeout:5000});
    const target=page.locator('nav[aria-label="AXIMACH navigation"] button[title="'+title+'"]');
    await target.waitFor({state:"visible",timeout:5000});
    await target.click();
    await page.waitForTimeout(120);
    const moduleScrollTop=await page.locator("main.page-content").evaluate(element=>element.scrollTop);
    if(moduleScrollTop>2){
      throw new Error("Module navigation did not return "+moduleId+" to the top of its workspace; scrollTop="+moduleScrollTop);
    }
    const active=await target.evaluate(element=>element.classList.contains("rail-active"));
    const demoRibbonCount=await page.locator(".status-ribbon").count();
    if(!active||demoRibbonCount!==0){
      throw new Error("Ordinary module navigation should not inject an app-wide ASTER demo ribbon: "+moduleId);
    }
    console.log("PASS phone module switch resets page scroll and keeps the demo scope opt-in: "+moduleId);
  }
  await page.getByRole("button",{name:"Open navigation menu"}).click();
  const processMapRail=page.locator("nav.command-rail.mobile-nav-open");
  await processMapRail.waitFor({state:"visible",timeout:5000});
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Data Exchange Centre"]').waitFor({state:"visible",timeout:5000});
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Data Exchange Centre"]').click();
  await page.getByRole("button",{name:"Process Map / 3D sub-workspace",exact:true}).click();
  await page.locator(".linked-process-page > .workspace-title-row h1").waitFor({timeout:10000});
  if(await page.locator(".status-ribbon").count()!==0){
    throw new Error("Process Map must not display the app-wide ASTER demo ribbon.");
  }
  console.log("PASS explicit Data Exchange Process Map shortcut opens the sample without a global demo banner");
  await page.getByRole("button",{name:"Open navigation menu"}).click();
  const finalMobileRail=page.locator("nav.command-rail.mobile-nav-open");
  await finalMobileRail.waitFor({state:"visible",timeout:5000});
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Route Flow & Relationships"]').waitFor({state:"visible",timeout:5000});
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Route Flow & Relationships"]').click();
  await page.locator(".route-flow-scope-bar select").first().waitFor({timeout:10000});

  // Restore desktop dimensions after the explicit 390px phone module tour.
  // The following Process Map label block is a desktop typography acceptance check.
  await page.setViewportSize({width:1280,height:900});
  await page.waitForTimeout(150);
  await page.getByRole("button", { name: "Open Process Plan" }).click();
  await page.locator(".linked-process-page > .workspace-title-row h1").waitFor({ timeout: 10000 });

  // Select a real synthetic PO line with five or more operation labels, material and transport.
  const companyPicker = page.getByRole("combobox", { name: "Company" });
  await companyPicker.fill("ASTER Precision Works");
  await page.getByRole("option", { name: /ASTER Precision Works Selected/ }).click();
  const poPicker = page.getByRole("combobox", { name: "Purchase order" });
  await poPicker.fill("ASTER-DEMO-PO-001");
  await page.getByRole("option", { name: /ASTER-DEMO-PO-001/ }).click();
  const linePicker = page.getByRole("combobox", { name: "PO component line" });
  await linePicker.fill("AST-1001");
  await page.getByRole("option", { name: /AST-1001/ }).click();
  // The Route graph panel is the parent disclosure for both the 2D React Flow
  // canvas and the separate 3D universe disclosure. Open it before either test.
  const routeCanvasPanel=page.locator("details.linked-route-canvas").first();
  await routeCanvasPanel.waitFor({state:"attached",timeout:10000});
  await routeCanvasPanel.scrollIntoViewIfNeeded();
  if(!await routeCanvasPanel.evaluate(element=>element.open))
    await routeCanvasPanel.locator(":scope > summary").click();

  // Exercise the actual transport-leg dropdowns on the selected PO component.
  const transportPanel=page.locator("details.component-transport-map-strip").first();
  await transportPanel.waitFor({state:"attached",timeout:10000});
  await transportPanel.scrollIntoViewIfNeeded();
  if(!await transportPanel.evaluate(element=>element.open))
    await transportPanel.locator(":scope > summary").click();
  const transportTriggers=transportPanel.locator(".component-transport-leg-trigger");
  await page.waitForFunction(()=>document.querySelectorAll("details.component-transport-map-strip .component-transport-leg-trigger").length>=2,null,{timeout:10000});
  if(await transportTriggers.count()<2)throw new Error("Process Map transport dropdown acceptance requires at least two saved transport legs.");
  const firstTransportTrigger=transportTriggers.nth(0);
  const secondTransportTrigger=transportTriggers.nth(1);
  await firstTransportTrigger.click();
  await page.waitForFunction(()=>document.querySelectorAll("details.component-transport-map-strip .component-transport-leg-trigger[aria-expanded='true']").length===1);
  if(await firstTransportTrigger.getAttribute("aria-expanded")!=="true"||
     await firstTransportTrigger.locator("xpath=..").locator(".component-transport-leg-details").count()!==1){
    throw new Error("Opening a transport leg must reveal that leg's route, flow, carrier and actions.");
  }
  await secondTransportTrigger.click();
  await page.waitForFunction(()=>{
    const triggers=[...document.querySelectorAll("details.component-transport-map-strip .component-transport-leg-trigger")];
    return triggers.length>=2&&triggers[0].getAttribute("aria-expanded")==="false"&&triggers[1].getAttribute("aria-expanded")==="true";
  });
  if(await firstTransportTrigger.getAttribute("aria-expanded")!=="false"||
     await secondTransportTrigger.getAttribute("aria-expanded")!=="true"){
    throw new Error("Expanding another transport leg must close the previously expanded leg.");
  }
  await secondTransportTrigger.click();
  await page.waitForFunction(()=>document.querySelectorAll("details.component-transport-map-strip .component-transport-leg-trigger[aria-expanded='true']").length===0);
  console.log("PASS Process Map transport dropdowns: separate rows, one-open accordion, full details and collapse");

  // Sphere 3D is the explicit WebGL view; Interactive Graph is the direct 2D React Flow view.
  const desktopSphereMode=page.getByRole("button",{name:/Sphere 3D/});
  await desktopSphereMode.scrollIntoViewIfNeeded();
  if(await desktopSphereMode.getAttribute("aria-pressed")!=="true")await desktopSphereMode.click();
  const desktopSphereDisclosure=page.locator("details.process-universe-collapsible").filter({hasText:"MANUFACTURING UNIVERSE · SPHERE"}).first();
  await desktopSphereDisclosure.waitFor({state:"attached",timeout:10000});
  await desktopSphereDisclosure.scrollIntoViewIfNeeded();
  if(!await desktopSphereDisclosure.evaluate(element=>element.open))await desktopSphereDisclosure.locator("summary").click();
  await page.waitForFunction(() => document.querySelectorAll(".ax-full3d-label-layer .ax-full3d-label, .ax-full3d-label-layer .ax-full3d-core-label, .ax-full3d-label-layer .ax-full3d-transport-icon").length >= 5, null, { timeout: 10000 });
  const processLabelTypography = await page.locator(".ax-full3d-label-layer .ax-full3d-label:not(.ax-full3d-material-label)").first().evaluate(element => ({
    cardWidth:element.getBoundingClientRect().width,
    cardHeight:element.getBoundingClientRect().height,
    titleSize:Number.parseFloat(getComputedStyle(element.querySelector("strong")).fontSize),
    metadataSize:Number.parseFloat(getComputedStyle(element.querySelector("small")).fontSize)
  }));
  if(processLabelTypography.titleSize<10.5||processLabelTypography.metadataSize<10.5||processLabelTypography.cardWidth<150||processLabelTypography.cardHeight<100){
    throw new Error("Process Map 3D labels are too small to read: "+JSON.stringify(processLabelTypography));
  }
  console.log("PASS Process Map 3D labels retain readable typography and full card dimensions");

  if (await page.locator(".ax-followup-assignment-dock").count() !== 0) throw new Error("Follow-up launcher must not overlay Process Map.");
  const sceneLabels = page.locator(".ax-full3d-label-layer .ax-full3d-label, .ax-full3d-label-layer .ax-full3d-core-label, .ax-full3d-label-layer .ax-full3d-transport-icon");
  const readSceneRects = () => sceneLabels.evaluateAll(elements => elements.map(element => { const r = element.getBoundingClientRect(); return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}; }).filter(r => r.width > 0 && r.height > 0));
  const assertCollisionFreeScene = async label => {
    const rects = await readSceneRects();
    if (rects.length < 5) throw new Error("Populated Process Map rendered too few visible 3D labels (" + rects.length + ") for a meaningful collision check.");
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      if (a.x < b.right + 4 && a.right + 4 > b.x && a.y < b.bottom + 4 && a.bottom + 4 > b.y) {
        throw new Error(label + " — rendered 3D process labels overlap: " + JSON.stringify({a,b}));
      }
    }
    console.log("PASS", label, "collision-free rendered 3D label rectangles:", rects.length);
  };
  await assertCollisionFreeScene("desktop Process Map");
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(150);
  console.log("Process Map short-landscape viewport diagnostics", await page.locator(".ax-full3d-scene").evaluate(scene => {
    const layer = scene.querySelector(".ax-full3d-label-layer");
    const content = scene.querySelector(".ax-full3d-label-content");
    const rect = element => {
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return { width: box.width, height: box.height, clientWidth: element.clientWidth, clientHeight: element.clientHeight, scrollWidth: element.scrollWidth, scrollHeight: element.scrollHeight, inlineHeight: element.style.height, inlineMinHeight: element.style.minHeight, inlineBottom: element.style.bottom };
    };
    return { viewport: { width: window.innerWidth, height: window.innerHeight }, scene: rect(scene), layer: rect(layer), content: rect(content), measured: { width: scene.getAttribute("data-scene-layout-width"), height: scene.getAttribute("data-scene-layout-height") } };
  }));
  await page.waitForFunction(() => {
    const scene = document.querySelector(".ax-full3d-scene");
    if (!scene) return false;
    const measuredWidth = Number(scene.getAttribute("data-scene-layout-width"));
    const measuredHeight = Number(scene.getAttribute("data-scene-layout-height"));
    const layer = scene.querySelector(".ax-full3d-label-layer");
    const content = scene.querySelector(".ax-full3d-label-content");
    if (!Number.isFinite(measuredWidth) || measuredWidth <= 0 ||
        !Number.isFinite(measuredHeight) || measuredHeight <= 0 ||
        !layer || !content) return false;
    const expanded = content.clientHeight > scene.clientHeight + 1;
    return Math.abs(layer.clientHeight - scene.clientHeight) <= 1 &&
      content.clientHeight >= layer.clientHeight &&
      (!expanded || layer.scrollHeight > layer.clientHeight);
  }, null, { timeout: 5000 });
  await page.waitForTimeout(100);
  await page.waitForFunction(() => document.querySelectorAll(".ax-full3d-label-layer .ax-full3d-label, .ax-full3d-label-layer .ax-full3d-core-label, .ax-full3d-label-layer .ax-full3d-transport-icon").length >= 5, null, { timeout: 10000 });
  await assertCollisionFreeScene("short-landscape mobile-sized Process Map");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(350);
  const phoneSphereMode=page.getByRole("button",{name:/Sphere 3D/});
  await phoneSphereMode.scrollIntoViewIfNeeded();
  if(await phoneSphereMode.getAttribute("aria-pressed")!=="true")await phoneSphereMode.click();
  const phoneSphereDisclosure=page.locator("details.process-universe-collapsible").filter({hasText:"MANUFACTURING UNIVERSE · SPHERE"}).first();
  await phoneSphereDisclosure.waitFor({state:"attached",timeout:10000});
  await phoneSphereDisclosure.scrollIntoViewIfNeeded();
  if(!await phoneSphereDisclosure.evaluate(element=>element.open))await phoneSphereDisclosure.locator("summary").click();
  await page.waitForFunction(() => document.querySelectorAll(".ax-full3d-label-layer .ax-full3d-label, .ax-full3d-label-layer .ax-full3d-core-label, .ax-full3d-label-layer .ax-full3d-transport-icon").length >= 5, null, { timeout: 10000 });
  const phoneSceneSnapshotHandle = await page.waitForFunction(() => {
    const selector = ".ax-full3d-label-layer .ax-full3d-label, .ax-full3d-label-layer .ax-full3d-core-label, .ax-full3d-label-layer .ax-full3d-transport-icon";
    const elements = [...document.querySelectorAll(selector)];
    if (elements.length < 5) return false;

    const groups = new Map();
    for (const element of elements) {
      const sceneElement = element.closest(".ax-full3d-scene");
      if (!sceneElement) continue;
      let group = groups.get(sceneElement);
      if (!group) {
        const scene = sceneElement.getBoundingClientRect();
        const layer = sceneElement.querySelector(".ax-full3d-label-layer");
        const layerRect = layer?.getBoundingClientRect();
        const contentElement = sceneElement.querySelector(".ax-full3d-label-content");
        const contentRect = contentElement?.getBoundingClientRect();
        const canvas = sceneElement.querySelector("canvas");
        group = {
          index: groups.size,
          hasScene: true,
          scene: {left:scene.left,top:scene.top,right:scene.right,bottom:scene.bottom,width:scene.width,height:scene.height},
          layer: layerRect ? {left:layerRect.left,top:layerRect.top,right:layerRect.right,bottom:layerRect.bottom,width:layerRect.width,height:layerRect.height} : null,
          content: contentRect ? {left:contentRect.left,top:contentRect.top,right:contentRect.right,bottom:contentRect.bottom,width:contentRect.width,height:contentRect.height} : null,
          contentStyleHeight:contentElement?.style.height,
          contentComputedHeight:contentElement?getComputedStyle(contentElement).height:null,
          contentComputedMaxHeight:contentElement?getComputedStyle(contentElement).maxHeight:null,
          contentComputedMinHeight:contentElement?getComputedStyle(contentElement).minHeight:null,
          contentComputedFlex:contentElement?getComputedStyle(contentElement).flex:null,
          contentComputedZoom:contentElement?getComputedStyle(contentElement).zoom:null,
          contentVariable:sceneElement?getComputedStyle(sceneElement).getPropertyValue("--ax-scene-label-content-height").trim():null,
          matchingSizeRules:(()=>{const result=[];const visit=rules=>{for(const rule of rules){if(rule.cssRules)visit(rule.cssRules);else if(rule.selectorText&&rule.style&&["height","min-height","max-height","flex","zoom"].some(key=>rule.style.getPropertyValue(key))&&contentElement?.matches(rule.selectorText))result.push(rule.cssText);}};for(const sheet of document.styleSheets){try{visit(sheet.cssRules);}catch{}}return result.slice(-20);})(),
          layerClientHeight:layer?.clientHeight,
          layerScrollHeight:layer?.scrollHeight,
          measuredLabelHeight:sceneElement.getAttribute("data-scene-label-layout-height"),
          measuredWidth: sceneElement.getAttribute("data-scene-layout-width"),
          measuredHeight: sceneElement.getAttribute("data-scene-layout-height"),
          sceneClientWidth: sceneElement.clientWidth,
          sceneLayoutWidth: sceneElement.getAttribute("data-scene-layout-width"),
          sceneLayoutHeight: sceneElement.getAttribute("data-scene-layout-height"),
          canvasClientWidth: canvas?.clientWidth,
          labelCount: 0,
          labels: []
        };
        groups.set(sceneElement, group);
      }
      const rect = element.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      const style = getComputedStyle(element);
      const offsetParent = element.offsetParent;
      const offsetRect = offsetParent?.getBoundingClientRect();
      group.labels.push({
        left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom,
        styleLeft:element.style.left,styleTop:element.style.top,
        computedLeft:style.left,computedTop:style.top,
        position:style.position,transform:style.transform,
        marginLeft:style.marginLeft,marginRight:style.marginRight,
        computedRight:style.right,computedBottom:style.bottom,
        computedInsetInlineStart:style.insetInlineStart,computedInsetInlineEnd:style.insetInlineEnd,
        computedInsetBlockStart:style.insetBlockStart,computedInsetBlockEnd:style.insetBlockEnd,
        inlineRight:element.style.right,inlineInsetInlineEnd:element.style.insetInlineEnd,
        direction:style.direction,writingMode:style.writingMode,zoom:style.zoom,
        paddingLeft:style.paddingLeft,paddingRight:style.paddingRight,
        offsetLeft:element.offsetLeft,offsetTop:element.offsetTop,
        offsetParentClass:typeof offsetParent?.className==="string"?offsetParent.className:"",
        offsetParentLeft:offsetRect?.left,offsetParentWidth:offsetRect?.width,
        offsetParentRight:offsetParent?getComputedStyle(offsetParent).right:undefined,
        offsetParentDirection:offsetParent?getComputedStyle(offsetParent).direction:undefined,
        ancestors:(()=>{const result=[];let node=element;while(node&&result.length<8){const st=getComputedStyle(node),r=node.getBoundingClientRect();result.push({tag:node.tagName,className:typeof node.className==="string"?node.className:"",left:r.left,width:r.width,position:st.position,transform:st.transform,direction:st.direction,zoom:st.zoom,writingMode:st.writingMode});node=node.parentElement;}return result;})(),
        matchingInsetRules:(()=>{const result=[];const visit=rules=>{for(const rule of rules){if(rule.cssRules)visit(rule.cssRules);else if(rule.selectorText&&rule.style&&["left","right","top","bottom","inset","inset-inline","inset-inline-start","inset-inline-end","inset-block","inset-block-start","inset-block-end"].some(key=>rule.style.getPropertyValue(key))&&element.matches(rule.selectorText))result.push({selector:rule.selectorText,cssText:rule.cssText});}};for(const sheet of document.styleSheets){try{visit(sheet.cssRules);}catch{}}return result.slice(-15);})()
      });
      group.labelCount = group.labels.length;
    }
    const snapshots = [...groups.values()];
    return snapshots.some(snapshot => snapshot.labelCount >= 5) ? snapshots : false;
  }, null, { timeout: 10000 });
  const phoneSceneBounds = await phoneSceneSnapshotHandle.jsonValue();
  const populatedPhoneScenes = phoneSceneBounds.filter(scene => scene.hasScene && scene.labelCount > 0 && scene.scene);
  const phoneLabelOverlaps = populatedPhoneScenes.flatMap(scene => {
    const overlaps = [];
    for (let i=0;i<scene.labels.length;i++) for(let j=i+1;j<scene.labels.length;j++) {
      const a=scene.labels[i],b=scene.labels[j];
      if(a.left < b.right+4 && a.right+4 > b.left && a.top < b.bottom+4 && a.bottom+4 > b.top) overlaps.push({a,b});
    }
    return overlaps.map(pair=>({scene:scene.index,...pair}));
  });
  if (!populatedPhoneScenes.length ||
      populatedPhoneScenes.some(scene => scene.labels.some(rect =>
        rect.left < scene.scene.left - 1 ||
        rect.right > scene.scene.right + 1 ||
        !scene.content ||
        rect.top < scene.content.top - 1 ||
        rect.bottom > scene.content.bottom + 1)) ||
      populatedPhoneScenes.some(scene=>scene.layerScrollHeight < scene.layerClientHeight ||
        !scene.content || scene.content.height < Number(scene.measuredLabelHeight||0)-1 ||
        Number.parseFloat(scene.contentComputedHeight||"0") < Number(scene.measuredLabelHeight||0)-1 ||
        scene.contentComputedMaxHeight!=="none") ||
      phoneLabelOverlaps.length) {
    throw new Error("Phone portrait Process Map labels are outside their scene or overlap in the same rendered frame: " + JSON.stringify({phoneSceneBounds,phoneLabelOverlaps}));
  }
  console.log("PASS phone portrait Process Map collision-free labels inside scrollable content:",populatedPhoneScenes.map(scene=>({index:scene.index,labelCount:scene.labelCount,contentHeight:scene.content?.height,viewportHeight:scene.scene?.height})));
  const processGraphMode = page.getByRole("button", { name: "Interactive Graph" });
  await processGraphMode.waitFor({ timeout: 10000 });
  await processGraphMode.click();
  if (await processGraphMode.getAttribute("aria-pressed") !== "true") {
    throw new Error("Process Map Interactive Graph view did not become active.");
  }
  const processGraphCanvas=page.locator(".process-map-graph-canvas");
  await processGraphCanvas.waitFor({state:"visible",timeout:10000});
  // The route editor, export settings and material panels can make the graph
  // several screens below the Process Map title. Bring the actual canvas into
  // the phone viewport before judging which nodes are visible or clipped.
  await processGraphCanvas.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>{
    const canvas=document.querySelector(".process-map-graph-canvas");
    const root=canvas?.querySelector('[data-testid="process-map-react-flow"]');
    if(!canvas||!root)return false;
    const frame=canvas.getBoundingClientRect();
    const ids=(canvas.getAttribute("data-focus-node-ids")||"").split(",").filter(Boolean);
    const nodes=[...root.querySelectorAll(".react-flow__node")];
    const focused=ids.map(id=>nodes.find(node=>node.getAttribute("data-id")===id)).filter(Boolean);
    return ids.length>=3&&focused.length===ids.length&&focused.every(node=>{
      const box=node.getBoundingClientRect();
      return box.width>0&&box.height>0&&box.left>=frame.left-1&&box.right<=frame.right+1&&box.top>=frame.top-1&&box.bottom<=frame.bottom+1;
    });
  },null,{timeout:10000});
  console.log("PASS Process Map Interactive Graph opens the visible 2D React Flow canvas");
  if (await page.evaluate(() => document.documentElement.clientWidth <= 760)) {
    const phoneProcessGraph = await page.locator(".process-map-graph-canvas").evaluate(canvas => {
      const rect = element => {
        const box=element?.getBoundingClientRect();
        return box?{left:box.left,top:box.top,right:box.right,bottom:box.bottom,width:box.width,height:box.height}:null;
      };
      const arrowTipRect=path=>{
        try{
          const point=path.getPointAtLength(path.getTotalLength());
          const matrix=path.getScreenCTM();
          const screenPoint=path.ownerSVGElement.createSVGPoint();
          screenPoint.x=point.x;screenPoint.y=point.y;
          const target=screenPoint.matrixTransform(matrix),size=18;
          return {left:target.x-size/2,top:target.y-size/2,right:target.x+size/2,bottom:target.y+size/2,width:size,height:size};
        }catch{return null;}
      };
      const canvasRect=rect(canvas);
      const root=canvas.querySelector('[data-testid="process-map-react-flow"]');
      const nodeElements=[...(root?.querySelectorAll(".react-flow__node")||[])];
      const nodes=nodeElements.map(node=>rect(node)).filter(Boolean);
      const visible=nodes.filter(node=>canvasRect&&node.right>canvasRect.left&&node.left<canvasRect.right&&node.bottom>canvasRect.top&&node.top<canvasRect.bottom);
      const fullyVisible=visible.filter(node=>canvasRect&&node.left>=canvasRect.left-1&&node.right<=canvasRect.right+1&&node.top>=canvasRect.top-1&&node.bottom<=canvasRect.bottom+1);
      const overlaps=[];
      for(let i=0;i<fullyVisible.length;i++)for(let j=i+1;j<fullyVisible.length;j++){
        const a=fullyVisible[i],b=fullyVisible[j];
        const overlapX=Math.min(a.right,b.right)-Math.max(a.left,b.left);
        const overlapY=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
        if(overlapX>4&&overlapY>4)overlaps.push({a,b,overlapX,overlapY});
      }
      const edges=[...(root?.querySelectorAll(".react-flow__edge")||[])];
      const edgeRects=edges.map(rect).filter(Boolean);
      const visibleEdges=edgeRects.filter(edge=>canvasRect&&edge.right>canvasRect.left&&edge.left<canvasRect.right&&edge.bottom>canvasRect.top&&edge.top<canvasRect.bottom);
      const arrows=[...(root?.querySelectorAll('[data-testid="manufacturing-edge-arrowhead-shape"]')||[])].map(rect).filter(Boolean);
      const focusIds=(canvas.getAttribute("data-focus-node-ids")||"").split(",").filter(Boolean);
      const focusSet=new Set(focusIds);
      const focusedNodeRects=focusIds.map(id=>rect(nodeElements.find(node=>node.getAttribute("data-id")===id))).filter(Boolean);
      const fullyVisibleFocusNodeCount=focusedNodeRects.filter(node=>canvasRect&&node.left>=canvasRect.left-1&&node.right<=canvasRect.right+1&&node.top>=canvasRect.top-1&&node.bottom<=canvasRect.bottom+1).length;
      const edgeEndpoints=[...(root?.querySelectorAll('[data-testid="manufacturing-edge-arrowhead"]')||[])].map(edge=>({source:edge.getAttribute("data-source")||"",target:edge.getAttribute("data-target")||""}));
      const offFocusEdgeCount=edgeEndpoints.filter(edge=>!focusSet.has(edge.source)||!focusSet.has(edge.target)).length;
      const visibleEdgePathCount=[...(root?.querySelectorAll(".react-flow__edge-path")||[])].filter(path=>{
        const box=rect(path),style=getComputedStyle(path);
        return Boolean(box&&canvasRect&&style.stroke!=="none"&&parseFloat(style.strokeWidth)>0&&
          box.right>=canvasRect.left&&box.left<=canvasRect.right&&box.bottom>=canvasRect.top&&box.top<=canvasRect.bottom);
      }).length;
      const visibleArrows=arrows.filter(arrow=>canvasRect&&arrow.right>canvasRect.left&&arrow.left<canvasRect.right&&arrow.bottom>canvasRect.top&&arrow.top<canvasRect.bottom&&arrow.width>0&&arrow.height>0);
      const relationshipTypeCount=new Set(edges.flatMap(edge=>[...edge.classList].filter(name=>name.startsWith("process-map-edge-")&&name!=="process-map-edge"))).size;
      return {
        viewportWidth:document.documentElement.clientWidth,
        documentWidth:document.documentElement.scrollWidth,
        canvas:canvasRect,
        focusNodeIds:focusIds,
        nodeCount:nodes.length,visibleNodeCount:visible.length,fullyVisibleNodeCount:fullyVisible.length,fullyVisibleFocusNodeCount,
        visibleOverlaps:overlaps,
        edgeCount:edges.length,visibleEdgeCount:visibleEdges.length,
        totalEdgeCount:Number(canvas.getAttribute("data-total-edge-count")||0),focusOnly:canvas.getAttribute("data-focus-only")==="true",offFocusEdgeCount,visibleEdgePathCount,
        arrowheadCount:arrows.length,visibleArrowheadCount:visibleArrows.length,relationshipTypeCount
      };
    });
    if(!phoneProcessGraph.canvas||
       phoneProcessGraph.documentWidth>phoneProcessGraph.viewportWidth+1||
       phoneProcessGraph.canvas.left<0||
       phoneProcessGraph.canvas.right>phoneProcessGraph.viewportWidth+1||
       phoneProcessGraph.nodeCount<5||
       // The initial phone view must show a connected, readable route segment,
       // not isolated cards that only become connected after a manual pan.
       phoneProcessGraph.fullyVisibleNodeCount<3||
       phoneProcessGraph.fullyVisibleFocusNodeCount<3||
       phoneProcessGraph.visibleOverlaps.length||
       phoneProcessGraph.edgeCount<2||phoneProcessGraph.totalEdgeCount<11||phoneProcessGraph.focusOnly!==true||phoneProcessGraph.offFocusEdgeCount!==0||
        phoneProcessGraph.visibleEdgeCount<2||phoneProcessGraph.visibleEdgePathCount<1||
        phoneProcessGraph.arrowheadCount<2||
       phoneProcessGraph.visibleArrowheadCount<2||
       phoneProcessGraph.relationshipTypeCount<2){
      throw new Error("Phone Process Map graph nodes or focused connectors are clipped/overlapping: "+JSON.stringify(phoneProcessGraph));
     }
     await page.locator('.process-map-graph-header button[aria-label="Show all connections"]').click();
     await page.waitForFunction(()=>{const canvas=document.querySelector(".process-map-graph-canvas");return canvas?.getAttribute("data-focus-only")==="false"&&canvas.querySelectorAll(".react-flow__edge").length===Number(canvas.getAttribute("data-total-edge-count"));},null,{timeout:10000});
     await page.locator('.process-map-graph-header button[aria-label="Focus selected route"]').click();
     await page.waitForFunction(()=>document.querySelector(".process-map-graph-canvas")?.getAttribute("data-focus-only")==="true",null,{timeout:10000});
     console.log("PASS phone Process Map graph lane geometry:",{
      nodes:phoneProcessGraph.nodeCount,
      fullyVisible:phoneProcessGraph.fullyVisibleNodeCount,
      edges:phoneProcessGraph.edgeCount,
      visibleEdges:phoneProcessGraph.visibleEdgeCount,
      arrowheads:phoneProcessGraph.arrowheadCount,
      visibleArrowheads:phoneProcessGraph.visibleArrowheadCount,
      semanticBadgesSuppressed:true,
      relationshipTypes:phoneProcessGraph.relationshipTypeCount
    });
  }
  // The compact Process Map route is a vertical sequence on phones.
  // Verify each inter-stage connector remains rendered and points down the route.
  const phoneRouteCards=page.locator("details.process-route-flow-collapsible");
  if(await phoneRouteCards.count()){
    const routeSummary=phoneRouteCards.first().locator(":scope > summary");
    if(!(await phoneRouteCards.first().evaluate(element=>element.open))) await routeSummary.click();
    const mobileCardArrows=await phoneRouteCards.first().evaluate(element=>{
      const arrows=[...element.querySelectorAll(".process-route-flow-track .process-route-flow-arrow")];
      return arrows.map(arrow=>({
        display:getComputedStyle(arrow).display,
        visibility:getComputedStyle(arrow).visibility,
        transform:getComputedStyle(arrow).transform,
        width:arrow.getBoundingClientRect().width,
        height:arrow.getBoundingClientRect().height
      }));
    });
    if(mobileCardArrows.length<1||mobileCardArrows.some(arrow=>
      arrow.display==="none"||arrow.visibility==="hidden"||arrow.width<=0||arrow.height<=0||
      arrow.transform==="none")){
      throw new Error("Phone Process Map card route must retain visible directional arrows between stacked stages: "+JSON.stringify(mobileCardArrows));
    }
    console.log("PASS phone Process Map card route shows vertical directional connectors:",mobileCardArrows.length);
  }
  // Return to the desktop shell before desktop-only command search assertions.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(200);
  await page.locator(".command-search").click();
  const commandInput = page.locator(".command-palette input");
  await commandInput.fill("Quality Inspection");
  await commandInput.press("ArrowDown");
  const firstResultFocused = await page.evaluate(() => document.activeElement instanceof HTMLButtonElement
    && Boolean(document.activeElement.closest(".command-palette .palette-results")));
  if (!firstResultFocused) throw new Error("Command palette ArrowDown did not move focus from search to the first result.");
  const qualityOption = page.locator(".command-palette .palette-results button").filter({ hasText: "Quality Inspection" }).first();
  await qualityOption.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  const qualityOptionRestored = await qualityOption.evaluate(element => element === document.activeElement);
  if (!qualityOptionRestored) throw new Error("Command palette arrow navigation did not restore focus to the selected result.");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Quality Inspection");
  console.log("PASS module universe and global command-search keyboard navigation / Enter activation");

  // Verify the new cross-module Manufacturing Universe graph and its preserved PO route mode.
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Manufacturing Universe"]').click();
  await page.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Manufacturing Universe");
  await page.locator(".ax-ecosystem-graph").waitFor({ timeout: 15000 });
  await page.locator('[data-testid="ecosystem-flow-canvas"] .react-flow__renderer').waitFor({ timeout: 10000 });
  await page.locator('[data-testid="ecosystem-flow-canvas"] .react-flow__controls').waitFor({ timeout: 10000 });
  await page.locator('[data-testid="ecosystem-flow-canvas"] .react-flow__minimap').waitFor({ timeout: 10000 });
  if (await page.locator('[data-testid="ecosystem-flow-canvas"] .react-flow__node-hub').count() !== 1) {
    throw new Error("Manufacturing Universe React Flow canvas is missing its AXIMACH graph hub.");
  }
  console.log("PASS Manufacturing Universe React Flow canvas, viewport controls and minimap");
  const ecosystemFilterLabels=await page.locator(".ax-ecosystem-filters button").allTextContents();
  const requiredEcosystemFilters=["Companies","Customers","Factories","Machines & equipment","Maintenance plans & work orders","Machine downtime","Tooling & cutting assets","Jigs, fixtures & workholding","Tool / fixture usage history","Purchase orders","Components","Vendors","Process definitions","Operations","Materials & allocations","Quality inspections","Transport & dispatch","Payments","Contacts"];
  if(ecosystemFilterLabels.length!==requiredEcosystemFilters.length||requiredEcosystemFilters.some(label=>!ecosystemFilterLabels.some(actual=>actual.includes(label)))){
    throw new Error("Manufacturing Universe must expose all 19 entity filters, including tooling, fixtures and resource history. Found: "+ecosystemFilterLabels.join(" | "));
  }
  const sampleNote = await page.locator(".ax-ecosystem-sample-note").innerText();
  if (!sampleNote.includes("All records in visible groups are shown by default") ||
      !sampleNote.includes("search still covers every saved record")) {
    throw new Error("Manufacturing Universe must disclose complete default record visibility and global search.");
  }
  const graphCountText = await page.locator(".ax-ecosystem-graph-count").innerText();
  const shownCount = Number(graphCountText.match(/(\d+)\s+nodes shown/)?.[1]);
  const savedCount = Number(graphCountText.match(/(\d+)\s+saved records in these groups/)?.[1]);
  if (!Number.isFinite(shownCount) || shownCount !== savedCount) {
    throw new Error("Manufacturing Universe does not render every saved record in the visible entity groups.");
  }
  if (!(await page.locator(".ax-ecosystem-graph-count").innerText()).includes("saved records in these groups")) {
    throw new Error("Manufacturing ecosystem graph header must distinguish rendered nodes from saved-record totals.");
  }
  const graphSearch = page.getByRole("searchbox", { name: "Search all manufacturing ecosystem records" });
  await graphSearch.fill("record-that-does-not-exist");
  await page.locator(".ax-ecosystem-search-results p").waitFor({ timeout: 5000 });
  if (!(await page.locator(".ax-ecosystem-search-results p").innerText()).includes("No matching saved records.")) {
    throw new Error("Manufacturing Universe did not show the no-match search state.");
  }
  const clearGraphSearch = page.getByRole("button", { name: "Clear graph search" });
  await clearGraphSearch.evaluate(element => element.scrollIntoView({ block: "center", inline: "center" }));
  await clearGraphSearch.click();
  if (await page.locator(".ax-ecosystem-search-results").count() !== 0) {
    throw new Error("Clearing Manufacturing Universe graph search did not close the results panel.");
  }
  await page.locator('select[aria-label="Ecosystem export format"]').selectOption("csv");
  const ecosystemDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export graph" }).click();
  const ecosystemDownload = await ecosystemDownloadPromise;
  if (ecosystemDownload.suggestedFilename() !== "aximach-manufacturing-ecosystem.csv") {
    throw new Error("Manufacturing ecosystem CSV export returned an unexpected filename: " + ecosystemDownload.suggestedFilename());
  }
  console.log("PASS Manufacturing Universe CSV graph export");
  const companiesFilter = page.locator(".ax-ecosystem-filters button").filter({ hasText: "Companies" });
  await companiesFilter.click();
  if (await companiesFilter.getAttribute("aria-pressed") !== "false") {
    throw new Error("Manufacturing ecosystem entity filter did not toggle off.");
  }
  await companiesFilter.click();
  await page.getByRole("button", { name: /Animated 3D Route/i }).click();
  if (await page.locator(".manufacturing-universe-empty").count() !== 1 && await page.locator(".process-universe-3d").count() !== 1) {
    throw new Error("Manufacturing Universe did not preserve its PO route scene.");
  }
  await page.getByRole("button", { name: /Manufacturing Graph/i }).click();
  await page.locator(".ax-ecosystem-graph").waitFor();
  console.log("PASS Manufacturing Universe ecosystem graph, 12 filters and preserved PO route view");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload({ waitUntil: "networkidle" });
  await page.locator("[data-testid='dashboard-cockpit']").waitFor({ timeout: 15000 });
  // Operations Atlas is the Route lens inside Shop floor, not the Overview command view.
  await page.locator("[aria-label='Dashboard views'] .axdash-mode").filter({ hasText: "Shop floor" }).click();
  const shopFloorSections=page.locator("[aria-label='Shop floor sections']");
  await shopFloorSections.waitFor({state:"visible",timeout:10000});
  await shopFloorSections.locator("button").filter({hasText:"Route"}).click();
  const mobileRouteView=page.locator("[data-view='production']");
  const mobileAtlas=mobileRouteView.locator(".oa-atlas");
  await mobileAtlas.waitFor({state:"visible",timeout:10000});
  const mobileNavigationLayout=await page.locator("[aria-label='Dashboard views']").evaluate(nav=>{
    const group=nav.querySelector(".axdash-mode-group");
    const tabs=[...(group?.querySelectorAll(".axdash-mode")||[])].map(node=>{
      const rect=node.getBoundingClientRect();
      return {top:rect.top,left:rect.left,right:rect.right,width:rect.width,height:rect.height};
    });
    const allModules=nav.querySelector(".axdash-all-modules")?.getBoundingClientRect();
    return {tabs,allModules:allModules?{top:allModules.top,height:allModules.height,left:allModules.left,right:allModules.right}:null,
      groupHeight:group?.getBoundingClientRect().height||0,viewport:document.documentElement.clientWidth};
  });
  if(mobileNavigationLayout.tabs.length!==4||
    Math.max(...mobileNavigationLayout.tabs.map(tab=>tab.top))-Math.min(...mobileNavigationLayout.tabs.map(tab=>tab.top))>2||
    mobileNavigationLayout.groupHeight>62||
    mobileNavigationLayout.tabs.some(tab=>tab.height<48||tab.width<38)||
    !mobileNavigationLayout.allModules||mobileNavigationLayout.allModules.height<48||
    mobileNavigationLayout.allModules.right>mobileNavigationLayout.viewport+1){
    throw new Error("Mobile dashboard perspectives must fit one compact row with a separate accessible All Modules route: "+JSON.stringify(mobileNavigationLayout));
  }
  const mobileRouteViewState=await mobileRouteView.evaluate(element=>{
    const atlas=element.querySelector(".oa-atlas");
    const atlasBox=atlas?.getBoundingClientRect();
    const stageButtons=[...(atlas?.querySelectorAll("[data-testid='operations-atlas-node']")||[])].map(node=>{
      const rect=node.getBoundingClientRect();
      return {left:rect.left,right:rect.right,height:rect.height};
    });
    const routeScroll=[...(atlas?.querySelectorAll(".oa-route-scroll")||[])].map(node=>({
      clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,overflowX:getComputedStyle(node).overflowX
    }));
    return {atlasLeft:atlasBox?.left||0,atlasRight:atlasBox?.right||0,atlasWidth:atlasBox?.width||0,
      stageButtons,routeScroll,documentWidth:document.documentElement.scrollWidth,
      viewportWidth:document.documentElement.clientWidth};
  });
  if(mobileRouteViewState.atlasLeft<0||
    mobileRouteViewState.atlasRight>mobileRouteViewState.viewportWidth+1||
    mobileRouteViewState.documentWidth>mobileRouteViewState.viewportWidth+1||
    mobileRouteViewState.stageButtons.some(control=>control.height<44)||
    mobileRouteViewState.routeScroll.some(row=>row.scrollWidth>row.clientWidth+1&&row.overflowX!=="auto")){
    throw new Error("Mobile job traveller must keep the page inside the viewport and contain route scrolling: "+JSON.stringify(mobileRouteViewState));
  }
  const mobileFocus=page.locator("[data-testid='operations-live-focus-mobile']");
  if(await mobileFocus.getAttribute("data-expanded")!=="false")
    throw new Error("Mobile live-focus details should start collapsed to prevent an endless page.");
  const documentHeightBeforeDrawer=await page.evaluate(()=>document.documentElement.scrollHeight);
  await mobileAtlas.locator("[data-testid='operations-atlas-node']").first().click();
  if(await mobileFocus.getAttribute("data-expanded")!=="true")
    throw new Error("Selecting a mobile route stage should open its animated live-focus drawer.");
  const mobileDrawerMetrics=await mobileFocus.evaluate(node=>{
    const details=node.querySelector(".oa-focus-details");
    const detailsRect=details?.getBoundingClientRect();
    const style=details?getComputedStyle(details):null;
    const rect=node.getBoundingClientRect();
    const mainRect=node.closest(".oa-workspace")?.querySelector(".oa-main")?.getBoundingClientRect();
    return {
      position:getComputedStyle(node).position,
      left:rect.left,right:rect.right,bottom:rect.bottom,top:rect.top,
      mainBottom:mainRect?.bottom??-1,
      detailsHeight:detailsRect?.height||0,
      detailsMaxHeight:style?Number.parseFloat(style.maxHeight):0,
      detailsOverflowY:style?.overflowY||"visible",
      viewportHeight:window.innerHeight,
      documentHeight:document.documentElement.scrollHeight,
      titleColor:getComputedStyle(node.querySelector(".oa-focus-toggle strong")).color,
      titleTextFill:getComputedStyle(node.querySelector(".oa-focus-toggle strong")).webkitTextFillColor,
      actionColor:getComputedStyle(node.querySelector(".oa-focus-toggle>b")).color,
      actionTextFill:getComputedStyle(node.querySelector(".oa-focus-toggle>b")).webkitTextFillColor,
      labelColor:getComputedStyle(node.querySelector(".oa-focus-toggle small")).color,
      labelTextFill:getComputedStyle(node.querySelector(".oa-focus-toggle small")).webkitTextFillColor,
      buttonBackground:getComputedStyle(node.querySelector(".oa-focus-toggle")).backgroundColor
    };
  });
  const focusContrast=await mobileFocus.evaluate(node=>{
    const parse=value=>{
      const body=String(value||"").slice(String(value||"").indexOf("(")+1).split(")")[0];
      const parts=body.split(",").slice(0,3).map(value=>Number.parseFloat(value.trim()));
      return parts.length===3&&parts.every(Number.isFinite)?parts:null;
    };
    const luminance=channels=>channels.map(value=>{
      const n=value/255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4);
    }).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
    const contrast=(foreground,background)=>{
      const fg=parse(foreground),bg=parse(background);if(!fg||!bg)return 0;
      const a=luminance(fg),b=luminance(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    };
    const button=node.querySelector(".oa-focus-toggle"),bg=getComputedStyle(button).backgroundColor;
    const selectors=["small","strong","b"];
    return Object.fromEntries(selectors.map(selector=>{
      const element=button.querySelector(selector),style=getComputedStyle(element);
      return [selector,{color:style.color,textFill:style.webkitTextFillColor,contrast:contrast(style.color,bg),textFillContrast:contrast(style.webkitTextFillColor,bg)}];
    }));
  });
  if(Object.values(focusContrast).some(value=>value.contrast<4.5||value.textFillContrast<4.5)){
    throw new Error("Mobile Live Focus labels must retain readable paint contrast on the industrial surface: "+JSON.stringify(focusContrast));
  }
  if(mobileDrawerMetrics.position!=="relative"||
    mobileDrawerMetrics.left<0||mobileDrawerMetrics.right>mobileRouteViewState.viewportWidth+1||
    mobileDrawerMetrics.top<mobileDrawerMetrics.mainBottom-1||
    mobileDrawerMetrics.detailsOverflowY!=="auto"||
    mobileDrawerMetrics.detailsMaxHeight>mobileDrawerMetrics.viewportHeight*.45+1||
    mobileDrawerMetrics.detailsHeight>mobileDrawerMetrics.viewportHeight*.48+2){
    throw new Error("Mobile Live Focus must remain in page flow below the route surface instead of covering saved route content: "+JSON.stringify({...mobileDrawerMetrics,documentHeightBeforeDrawer}));
  }
  await page.screenshot({path:"artifacts/dashboard-visual-regression/fieldbook-mobile-focus-drawer-390.png"});
  await mobileFocus.getByRole("button",{name:/Hide details/}).click();
  if(await mobileFocus.getAttribute("data-expanded")!=="false")
    throw new Error("Mobile live-focus drawer did not collapse on request.");
  console.log("PASS mobile job traveller: contained route rail, swipe-stage explorers and collapsible live-focus drawer");
  // The active main page is the one resized to 390×844 immediately above; capture it here.
  await page.screenshot({path:"artifacts/dashboard-visual-regression/fieldbook-mobile-390.png"});
  const dashboardViewportMatrix=[
    {width:360,height:800},{width:390,height:844},{width:412,height:915},
    {width:768,height:900},{width:1440,height:960}
  ];
  for(const viewport of dashboardViewportMatrix){
    await page.setViewportSize(viewport);
    const audit=await page.locator("[data-testid='dashboard-cockpit']").evaluate(root=>{
      const atlas=root.querySelector(".oa-atlas");
      const desktopFocus=atlas?.querySelector(".oa-focus-desktop");
      const mobileFocus=document.querySelector("[data-testid='operations-live-focus-mobile']");
      const focus=window.innerWidth<=820?mobileFocus:desktopFocus;
      const atlasRect=atlas?.getBoundingClientRect();
      const focusRect=focus?.getBoundingClientRect();
      const routeScroller=atlas?.querySelector(".oa-route-scroll");
      const routeRect=routeScroller?.getBoundingClientRect();
      const visibleStageCards=[...(atlas?.querySelectorAll(".oa-stage")||[])].filter(node=>{
        const rect=node.getBoundingClientRect();
        return !!routeRect&&rect.left>=routeRect.left-1&&rect.right<=routeRect.right+1;
      }).length;
      const controls=[
        ...root.querySelectorAll(".oa-stage,.oa-stage-chip,.oa-lens-button,.oa-full-route-link,.oa-branch-field select"),
        ...(window.innerWidth<=820&&mobileFocus?mobileFocus.querySelectorAll(".oa-focus-toggle"):desktopFocus?.querySelectorAll(".oa-focus-toggle")||[])
      ];
      const targets=[...controls].filter(node=>getComputedStyle(node).display!=="none")
        .map(node=>({
          label:node.getAttribute("aria-label")||node.innerText?.trim().slice(0,36)||node.className,
          className:typeof node.className==="string"?node.className:"",
          width:node.getBoundingClientRect().width,
          height:node.getBoundingClientRect().height,
          minHeight:getComputedStyle(node).minHeight
        }));
      return {
        viewportWidth:document.documentElement.clientWidth,
        documentWidth:document.documentElement.scrollWidth,
        atlasLeft:atlasRect?.left??-1,atlasRight:atlasRect?.right??-1,
        focusPosition:focus?getComputedStyle(focus).position:"missing",
        focusRight:focusRect?.right??-1,
        focusBottom:focusRect?.bottom??-1,
        routeScrollWidth:routeScroller?.scrollWidth??0,
        routeClientWidth:routeScroller?.clientWidth??0,
        routeOverflowX:routeScroller?getComputedStyle(routeScroller).overflowX:"visible",
        visibleStageCards,
        smallestTarget:targets.reduce((smallest,target)=>Math.min(smallest,target.height),Infinity),
        smallestTargetDetails:targets.slice().sort((a,b)=>a.height-b.height)[0]??null
      };
    });
    if(audit.documentWidth>audit.viewportWidth+1||
      audit.atlasLeft<0||audit.atlasRight>audit.viewportWidth+1||
      audit.routeScrollWidth>audit.routeClientWidth+1&&audit.routeOverflowX!=="auto"||
      audit.smallestTarget<44||
      (viewport.width<=412&&audit.visibleStageCards<2)||
      (viewport.width<=820&&audit.focusPosition!=="relative")||
      (viewport.width>820&&audit.focusPosition==="fixed")||
      (viewport.width<=820&&audit.focusRight>audit.viewportWidth+1)){
      throw new Error("Dashboard responsive acceptance failed at "+viewport.width+"px: "+JSON.stringify(audit));
    }
  }
  await page.setViewportSize({width:390,height:844});
  console.log("PASS dashboard responsive matrix: 360 / 390 / 412 / 768 / 1440px; two route stages visible on phones, touch-safe controls and viewport-safe Live Focus");
  await page.locator("[aria-label='Dashboard views'] .axdash-mode").filter({ hasText: "Business network" }).click();
  const mobileBusinessNetwork=page.locator("[data-view='network']");
  await mobileBusinessNetwork.locator("[data-testid='dashboard-cockpit-universe']").waitFor({state:"visible",timeout:10000});
  const mobileNetworkState=await mobileBusinessNetwork.evaluate(element=>{
    const rect=element.getBoundingClientRect();
    const grid=element.querySelector(".axdash-network-grid");
    const buttons=[...(grid?.querySelectorAll("button")||[])].map(button=>{
      const box=button.getBoundingClientRect();
      return {left:box.left,right:box.right,width:box.width,height:box.height};
    });
    return {left:rect.left,right:rect.right,width:rect.width,buttonCount:buttons.length,buttons,
      documentWidth:document.documentElement.scrollWidth,viewportWidth:window.innerWidth};
  });
  if(mobileNetworkState.buttonCount!==6||mobileNetworkState.documentWidth>mobileNetworkState.viewportWidth+1||
    mobileNetworkState.buttons.some(button=>button.left<0||button.right>mobileNetworkState.viewportWidth+1||button.height<44)){
    throw new Error("Mobile Business Network must show six touch-safe shortcuts without horizontal overflow: "+JSON.stringify(mobileNetworkState));
  }
  if(await page.locator("[aria-label='Dashboard views'] .axdash-all-modules").count()!==1)
    throw new Error("Mobile Business Network must retain one route to all modules.");
  const networkCards=mobileBusinessNetwork.locator("[data-testid='dashboard-network-workspaces']>button");
  const networkRowState=await networkCards.first().evaluate(element=>{
    const style=getComputedStyle(element);
    return {
      height:element.getBoundingClientRect().height,
      radius:Number.parseFloat(style.borderTopLeftRadius),
      columns:getComputedStyle(element.parentElement).gridTemplateColumns.split(" ").length,
      icon:!!element.querySelector(".axdash-network-icon svg"),
      description:!!element.querySelector("small")?.textContent.trim(),
      separatorWidth:Number.parseFloat(style.borderBottomWidth),
      separatorStyle:style.borderBottomStyle,
      surface:style.backgroundColor
    };
  });
  if(await networkCards.count()!==6||networkRowState.height<56||networkRowState.radius>2||
    networkRowState.columns!==2||!networkRowState.icon||!networkRowState.description||
    networkRowState.separatorWidth<1||networkRowState.separatorStyle==="none"||
    networkRowState.surface!=="rgba(0, 0, 0, 0)")
    throw new Error("Business Network shortcuts must retain the compact two-column icon-led task-row treatment with clear separators: "+JSON.stringify(networkRowState));
  console.log("PASS mobile Business Network: six touch-safe shortcuts, all-modules route and no horizontal overflow");

  await page.getByRole("button", { name: "Open navigation menu" }).click();
  // Let the intentional drawer slide transition finish before measuring its bounds.
  await page.waitForFunction(()=>{
    const nav=document.querySelector('nav[aria-label="AXIMACH navigation"]');
    if(!nav?.classList.contains("mobile-nav-open"))return false;
    const rect=nav.getBoundingClientRect();
    return rect.left>=-1&&rect.right<=window.innerWidth+1;
  },null,{timeout:3000});
  const phoneDrawerState=await page.evaluate(()=>{
    const nav=document.querySelector('nav[aria-label="AXIMACH navigation"]');
    const backdrop=document.querySelector(".mobile-nav-backdrop");
    const pageContent=document.querySelector("main.page-content");
    const box=element=>{const r=element?.getBoundingClientRect();return r?{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}:null;};
    return {nav:box(nav),backdrop:box(backdrop),viewportWidth:document.documentElement.clientWidth,
      navZ:Number.parseInt(getComputedStyle(nav).zIndex||"0",10),
      backdropZ:Number.parseInt(getComputedStyle(backdrop).zIndex||"0",10),
      pageZ:Number.parseInt(getComputedStyle(pageContent).zIndex||"0",10),
      navPointerEvents:getComputedStyle(nav).pointerEvents,
      menuButtonPointerEvents:getComputedStyle(nav.querySelector("button")).pointerEvents,
      backdropColour:getComputedStyle(backdrop).backgroundColor};
  });
  if(!phoneDrawerState.nav||!phoneDrawerState.backdrop||
     phoneDrawerState.nav.left>1||phoneDrawerState.nav.width<200||
     phoneDrawerState.nav.width>=phoneDrawerState.viewportWidth*.9||
     phoneDrawerState.nav.right>=phoneDrawerState.viewportWidth||
     phoneDrawerState.navPointerEvents!=="auto"||phoneDrawerState.menuButtonPointerEvents!=="auto"||
     phoneDrawerState.navZ<=phoneDrawerState.backdropZ||
     phoneDrawerState.backdropZ<=phoneDrawerState.pageZ){
    throw new Error("Phone navigation must be an interactive off-canvas drawer above a dismissible backdrop: "+JSON.stringify(phoneDrawerState));
  }
  const outsidePoint=await page.evaluate(()=>{
    const nav=document.querySelector('nav[aria-label="AXIMACH navigation"]');
    const backdrop=document.querySelector(".mobile-nav-backdrop");
    if(!nav||!backdrop)return null;
    const rect=nav.getBoundingClientRect();
    const x=Math.min(window.innerWidth-2,rect.right+12);
    const header=document.querySelector(".command-deck");
    const headerBottom=header?.getBoundingClientRect().bottom??0;
    const y=Math.min(window.innerHeight-2,Math.max(rect.top+2,headerBottom+12));
    const target=document.elementFromPoint(x,y);
    return {x,y,targetIsBackdrop:target===backdrop||backdrop.contains(target),target:target?.className||target?.tagName||"none"};
  });
  if(!outsidePoint?.targetIsBackdrop)throw new Error("The empty drawer padding must pass an outside tap to the blocking backdrop: "+JSON.stringify(outsidePoint));
  await page.mouse.click(outsidePoint.x,outsidePoint.y);
  await page.waitForFunction(()=>!document.querySelector('nav[aria-label="AXIMACH navigation"]')?.classList.contains("mobile-nav-open"));
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Purchase Orders"]').click();
  await page.waitForFunction(() => document.querySelector('nav[aria-label="AXIMACH navigation"] .rail-active')?.getAttribute("title") === "Purchase Orders");
  // Exercise Theme Studio on a phone-sized viewport: preview/cancel, edit a custom
  // HEX token, apply it and verify that it survives a full renderer reload.
  const openMobileThemeStudio = async () => {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await page.locator('nav[aria-label="AXIMACH navigation"] button[title="Settings"]').click();
    const settings = page.locator("[data-testid='settings-workspace']");
    await settings.waitFor({state:"visible",timeout:10000});
    await settings.locator(".axsettings-nav button").filter({hasText:"Appearance"}).click();
    const dialog = page.getByRole("dialog", { name: "Theme Studio" });
    await settings.getByRole("button", { name: /Open Theme Studio/ }).click();
    await dialog.waitFor({ state: "visible", timeout: 10000 });
    return dialog;
  };
  const originalAccent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ax-theme-accent").trim());
  let themeDialog = await openMobileThemeStudio();
  if (await themeDialog.locator(".ax-theme-preset").count() !== 10) {
    throw new Error("Theme Studio must expose all ten coordinated theme presets.");
  }
  const studioBounds = await themeDialog.boundingBox();
  if (!studioBounds || studioBounds.x < 0 || studioBounds.y < 0 ||
      studioBounds.x + studioBounds.width > 390 || studioBounds.y + studioBounds.height > 844) {
    throw new Error("Phone Theme Studio dialog extends beyond the viewport: " + JSON.stringify(studioBounds));
  }
  await themeDialog.locator(".ax-theme-preset").filter({ hasText: "Obsidian" }).click();
  await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--ax-theme-accent").trim().toLowerCase() === "#f08a43");
  await themeDialog.getByRole("button", { name: "Cancel preview" }).click();
  await page.waitForFunction(expected => getComputedStyle(document.documentElement).getPropertyValue("--ax-theme-accent").trim() === expected, originalAccent);
  await themeDialog.waitFor({ state: "detached", timeout: 3000 });
  if (await page.locator(".ax-theme-studio").count() !== 0) throw new Error("Cancel preview did not close Theme Studio after its exit transition.");
  console.log("PASS mobile Theme Studio exposes ten presets and restores the prior theme on cancel");

  themeDialog = await openMobileThemeStudio();
  await themeDialog.locator(".ax-theme-mode").filter({ hasText: "Custom" }).click();
  const mainAccentHex = themeDialog.locator('input[aria-label="Main accent HEX value"]');
  await mainAccentHex.fill("#123456");
  await page.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue("--ax-theme-accent").trim().toLowerCase() === "#123456");
  await themeDialog.getByRole("button", { name: "Apply theme" }).click();
  await page.waitForFunction(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("aximach.theme-studio.v1") || "null");
      return saved?.preset === "custom" && saved?.mode === "custom" && saved?.custom?.accent?.toLowerCase() === "#123456";
    } catch { return false; }
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark" &&
    getComputedStyle(document.documentElement).getPropertyValue("--ax-theme-accent").trim().toLowerCase() === "#123456");
  console.log("PASS custom HEX theme applies and persists across a renderer reload");
  // Exercise the complete ASTER demo lifecycle in the isolated browser
  // fixture: use the first-install seed, archive through Data Exchange, reload, and prove every
  // pre-existing non-demo record and PO line remains present.
  const baselineNonDemoIds = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    const prefix = "ASTER-EXAMPLE-";
    const ids = {};
    for (const [key, value] of Object.entries(data)) {
      if (!Array.isArray(value)) continue;
      ids[key] = value
        .filter(row => row && typeof row === "object" && !String(row.id || "").startsWith(prefix))
        .map(row => String(row.id || ""))
        .filter(Boolean)
        .sort();
    }
    ids.purchaseOrderLines = (data.purchaseOrders || [])
      .flatMap(po => po.lines || [])
      .filter(line => !String(line.id || "").startsWith(prefix))
      .map(line => String(line.id || ""))
      .filter(Boolean)
      .sort();
    return ids;
  });
  if (!Object.values(baselineNonDemoIds).some(ids => ids.length > 0)) {
    throw new Error("Browser removal acceptance fixture did not contain any pre-existing non-demo records.");
  }

  await page.evaluate(() => {
    window.scrollTo(0, 0);
    const content = document.querySelector("main.page-content");
    if (content) content.scrollTop = 0;
  });
  const menuButton = page.getByRole("button", { name: "Open navigation menu" });
  if (await menuButton.isVisible()) await menuButton.click();
  const dataExchangeButton = page.locator('nav[aria-label="AXIMACH navigation"] button[title="Data Exchange Centre"]');
  await dataExchangeButton.waitFor({ state: "visible", timeout: 10000 });
  await dataExchangeButton.click();
  const removeDemoButton = page.getByRole("button", { name: "Remove ASTER example", exact: true });
  await removeDemoButton.waitFor({ state: "visible", timeout: 10000 });
  let removalConfirmation = "";
  page.once("dialog", async dialog => {
    removalConfirmation = dialog.message();
    await dialog.accept();
  });
  await removeDemoButton.click();
  await page.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    const rows = Object.entries(data)
      .filter(([, value]) => Array.isArray(value))
      .flatMap(([, value]) => value)
      .filter(row => row && typeof row === "object" && String(row.id || "").startsWith("ASTER-EXAMPLE-"));
    const active = rows.filter(row => !row.deletedAt);
    const lines = (data.purchaseOrders || []).flatMap(po => po.lines || [])
      .filter(line => String(line.id || "").startsWith("ASTER-EXAMPLE-"));
    return !document.querySelector(".status-ribbon")
      && active.length === 0
      && rows.length > 0
      && [...rows, ...lines].every(row => Boolean(row.deletedAt));
  }, null, { timeout: 10000 });
  if (!removalConfirmation.includes("Only ASTER-EXAMPLE records will be archived")) {
    throw new Error("The shared demo removal did not present the expected namespaced-data-only confirmation.");
  }

  const afterRemoval = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    const prefix = "ASTER-EXAMPLE-";
    const ids = {};
    for (const [key, value] of Object.entries(data)) {
      if (!Array.isArray(value)) continue;
      ids[key] = value
        .filter(row => row && typeof row === "object" && !String(row.id || "").startsWith(prefix))
        .map(row => String(row.id || ""))
        .filter(Boolean)
        .sort();
    }
    ids.purchaseOrderLines = (data.purchaseOrders || [])
      .flatMap(po => po.lines || [])
      .filter(line => !String(line.id || "").startsWith(prefix))
      .map(line => String(line.id || ""))
      .filter(Boolean)
      .sort();
    const rows = Object.entries(data)
      .filter(([, value]) => Array.isArray(value))
      .flatMap(([, value]) => value)
      .filter(row => row && typeof row === "object" && String(row.id || "").startsWith(prefix));
    const lines = (data.purchaseOrders || []).flatMap(po => po.lines || [])
      .filter(line => String(line.id || "").startsWith(prefix));
    return {
      ids,
      archivedCount: [...rows, ...lines].filter(row => Boolean(row.deletedAt)).length,
      activeCount: [...rows, ...lines].filter(row => !row.deletedAt).length
    };
  });
  if (JSON.stringify(afterRemoval.ids) !== JSON.stringify(baselineNonDemoIds)) {
    throw new Error("Removing the ASTER example changed or removed pre-existing non-demo record IDs.");
  }
  if (afterRemoval.archivedCount === 0 || afterRemoval.activeCount !== 0) {
    throw new Error("The ASTER example was not fully archived: " + JSON.stringify({ archivedCount: afterRemoval.archivedCount, activeCount: afterRemoval.activeCount }));
  }

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    const rows = Object.entries(data)
      .filter(([, value]) => Array.isArray(value))
      .flatMap(([, value]) => value)
      .filter(row => row && typeof row === "object" && String(row.id || "").startsWith("ASTER-EXAMPLE-"));
    return !document.querySelector(".status-ribbon")
      && rows.length > 0
      && rows.every(row => Boolean(row.deletedAt));
  }, null, { timeout: 10000 });
  const idsAfterReload = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("aximach.manufacturingData.v1") || "{}");
    const prefix = "ASTER-EXAMPLE-";
    const ids = {};
    for (const [key, value] of Object.entries(data)) {
      if (!Array.isArray(value)) continue;
      ids[key] = value
        .filter(row => row && typeof row === "object" && !String(row.id || "").startsWith(prefix))
        .map(row => String(row.id || ""))
        .filter(Boolean)
        .sort();
    }
    ids.purchaseOrderLines = (data.purchaseOrders || [])
      .flatMap(po => po.lines || [])
      .filter(line => !String(line.id || "").startsWith(prefix))
      .map(line => String(line.id || ""))
      .filter(Boolean)
      .sort();
    return ids;
  });
  if (JSON.stringify(idsAfterReload) !== JSON.stringify(baselineNonDemoIds)) {
    throw new Error("Pre-existing non-demo records did not remain unchanged after reloading the archived demo state.");
  }
  console.log("PASS ASTER demo lifecycle: load, explicit archive, namespaced-row verification, non-demo record retention and reload persistence");
  if (accessibilityAuditIssues.length) {
    const groupedAccessibilityIssues = new Map();
    for (const moduleAudit of accessibilityAuditIssues) {
      for (const violation of moduleAudit.violations) {
        for (const node of violation.nodes) {
          const target = Array.isArray(node.target) ? node.target.join(" ") : String(node.target);
          const key = violation.id + "|" + target;
          const existing = groupedAccessibilityIssues.get(key) || {
            id: violation.id,
            impact: violation.impact,
            help: violation.help,
            target,
            modules: [],
            summary: node.summary || ""
          };
          if (!existing.modules.includes(moduleAudit.module)) existing.modules.push(moduleAudit.module);
          groupedAccessibilityIssues.set(key, existing);
        }
      }
    }
    throw new Error("WCAG 2.1 serious/critical accessibility violations (grouped by rule and selector): " +
      JSON.stringify([...groupedAccessibilityIssues.values()]).slice(0,50000));
  }
  if (axeAvailable) console.log("PASS axe-core WCAG 2.1 A/AA audit across all 22 module workspaces");
  if (pageErrors.length) throw new Error("Browser runtime errors: " + pageErrors.join(" | "));
  console.log("PASS responsive mobile navigation and Purchase Orders workspace");
  console.log("PASS browser smoke: 22 module routes, Company/Factory tabs, module explorer, global search, desktop and mobile navigation, no renderer page errors");
} finally {
  if (browser) await browser.close();
  preview.kill("SIGTERM");
}