import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../src/App.tsx");
const universe = read("../src/ManufacturingUniverseWorkspace.tsx");
const importer = read("../src/asterPrecisionExample.ts");
const inventory = read("../src/InventoryWorkspace.tsx");
const catalogue = read("../src/materialCatalogue.ts");
const quickCreate = read("../src/OperationQuickCreate.tsx");
const componentMaster = read("../src/ManufacturingMasterWorkspace.tsx");
const inlineEditor = read("../src/OperationInlineEditor.tsx");
const icons = read("../src/MechanicalOperationIcon.tsx");
const iconStudio = read("../src/IconStudio.tsx");

test("one reversible shared example is loaded and archived from Data Exchange Centre", () => {
  assert.ok(app.includes("importAsterPrecisionExample(current)"));
  assert.ok(app.includes("update(current => importAsterPrecisionExample(current))"));
  assert.ok(app.includes("archiveAsterPrecisionExample(current)"));
  assert.ok(app.includes("update(current => archiveAsterPrecisionExample(current))"));
  assert.ok(app.includes("Load ASTER example into data"));
  assert.ok(app.includes("Remove ASTER example"));
  assert.ok(app.includes("Only ASTER-EXAMPLE records will be archived"));
});

test("Manufacturing Universe has no isolated static preview masquerading as shared live records", () => {
  assert.ok(!universe.includes("SingleComponentRouteGraphDemo"));
  assert.ok(!universe.includes("One Component Preview"));
  assert.ok(universe.includes("ManufacturingEcosystemGraph data={data}"));
  assert.ok(universe.includes("ProcessUniverse3D"));
});

test("material master uses permanent family groups, kg/piece units and kg/m3 density references", () => {
  assert.ok(inventory.includes('MATERIAL_TYPE_GROUPS.map(group=><optgroup'));
  assert.ok(inventory.includes('value={materialDraft.unit==="kg"?"kg":"piece"}'));
  assert.ok(inventory.includes('<option value="kg">Kilogram (kg)</option><option value="piece">Piece / each</option>'));
  assert.ok(inventory.includes("Density (kg/m³)"));
  assert.ok(inventory.includes('densityUnit:"kg/m3"'));
  assert.ok(catalogue.includes('export function materialReferenceForGrade'));
  assert.ok(catalogue.includes('export function materialDensityReference'));
  assert.ok(catalogue.includes('["Carbon steel","EN8",7850'));
  assert.ok(catalogue.includes('["Aluminium","Aluminium 6082",2700'));
  assert.ok(catalogue.includes("kg/m³"));
});

test("Material Directory stock-shape picker and every engineering diagram stay aligned to editable dimension fields", () => {
  const styles = read("../src/master-directory-design.css");
  const diagram = read("../src/MaterialShapeDiagram.tsx");
  assert.ok(inventory.includes("materialShapePickerOpen"));
  assert.ok(inventory.includes('aria-haspopup="dialog"'));
  assert.ok(inventory.includes('role="dialog" aria-modal="true"'));
  assert.ok(inventory.includes('role="radiogroup" aria-label="Stock shape options"'));
  assert.ok(inventory.includes('type="radio" name="aximach-material-stock-shape"'));
  assert.ok(inventory.includes("onChange={()=>chooseMaterialShape(shape)}"));
  assert.ok(inventory.includes('setMaterialDraft(current=>({...current,shapeType:shape}))'));
  assert.ok(inventory.includes('if(event.key==="Escape")setMaterialShapePickerOpen(false)'));
  assert.ok(!inventory.includes('<label>Stock shape<select'));
  assert.ok(styles.includes(".material-shape-picker-options"));
  assert.ok(styles.includes("max-height:min(82dvh,720px)"));
  assert.ok(styles.includes("@media(max-width:640px)"));
  assert.ok(styles.includes(".material-shape-picker-radio"));
  assert.ok(inventory.includes('import MaterialShapeDiagram from "./MaterialShapeDiagram"'));
  assert.ok(inventory.includes('<MaterialShapeDiagram shape={materialDraft.shapeType||"Round bar"} unit={materialDraft.dimensionUnit||"mm"}/>'));
  assert.ok(inventory.includes('MATERIAL_DIMENSION_MARKS[materialDraft.shapeType||"Round bar"][dimension.key]+" — "'));

  const allShapes = [
    "Round bar","Square bar","Hexagonal bar","Flat bar","Sheet","Plate","Coil","Pipe",
    "Round tube","Square tube","Rectangular tube","Angle","Channel","I-beam / H-beam",
    "T-section","Wire","Wire rod","Billet","Bloom","Slab","Casting","Forging",
    "Perforated sheet","Chequered plate","Expanded metal / mesh","Custom profile","Cut blank","Other"
  ];
  for (const shape of allShapes) {
    assert.ok(inventory.includes('"'+shape+'":['), "editable dimensions missing for "+shape);
    assert.ok(diagram.includes('"'+shape+'": ['), "dimension key missing from diagram for "+shape);
    assert.ok(inventory.includes('"'+shape+'":{'), "dimension-letter mapping missing for "+shape);
  }

  // Input identity/order must match the diagram key for all non-default stock families.
  assert.ok(inventory.includes('"Coil":[{key:"outerDiameter",label:"Outside diameter (OD, mm)"},{key:"innerDiameter",label:"Inside diameter (ID, mm)"},{key:"width",label:"Coil width (mm)"},{key:"thickness",label:"Strip thickness (mm)"}]'));
  assert.ok(inventory.includes('"I-beam / H-beam":[{key:"height",label:"Overall height (mm)"},{key:"flangeWidth",label:"Flange width (mm)"},{key:"webThickness",label:"Web thickness (mm)"},{key:"flangeThickness",label:"Flange thickness (mm)"},{key:"length",label:"Length (mm)"}]'));
  assert.ok(inventory.includes('"Casting":[{key:"width",label:"Overall envelope width (mm)"},{key:"height",label:"Overall envelope height (mm)"},{key:"thickness",label:"Section thickness (mm)"},{key:"length",label:"Length / depth (mm)"}]'));
  assert.ok(inventory.includes('"Perforated sheet":[{key:"width",label:"Width (mm)"},{key:"length",label:"Length (mm)"},{key:"thickness",label:"Thickness (mm)"}]'));
  assert.ok(inventory.includes('"Custom profile":[{key:"width",label:"Envelope width (mm)"},{key:"height",label:"Envelope height (mm)"},{key:"thickness",label:"Reference section thickness (mm)"},{key:"length",label:"Stock length (mm)"}]'));
  assert.ok(inventory.includes('"Cut blank":[{key:"width",label:"Blank width (mm)"},{key:"length",label:"Blank length (mm)"},{key:"thickness",label:"Blank thickness (mm)"}]'));
  assert.ok(inventory.includes('"Other":[{key:"width",label:"Envelope width (mm)"},{key:"height",label:"Envelope height (mm)"},{key:"thickness",label:"Section depth / thickness (mm)"},{key:"length",label:"Stock length (mm)"}]'));

  // Round, square and hexagonal bar end views plus separate longitudinal L views.
  assert.ok(diagram.includes('["Round bar","Wire","Wire rod"].includes(shape)'));
  assert.ok(diagram.includes('<circle cx="160" cy="150" r="66"'));
  assert.ok(diagram.includes('label="D"'));
  assert.ok(diagram.includes('<Dim x1={94} y1={150} x2={226} y2={150} label="D"'));
  assert.ok(!diagram.includes('<Dim x1={88} y1={150} x2={232} y2={150} label="D"'));
  assert.ok(diagram.includes('label="AF"'));
  // AF on the regular hexagon is measured between opposing vertical flats, not along one flat edge.
  assert.ok(diagram.includes('<Dim x1={102} y1={246} x2={218} y2={246} label="AF"'));
  assert.ok(!diagram.includes('<Dim x1={242} y1={110} x2={242} y2={190} label="AF"'));
  // A cut blank has exactly plan width, plan length and edge thickness; no redundant height field.
  assert.ok(diagram.includes('if (shape === "Cut blank")'));
  assert.ok(diagram.includes('RECTANGULAR CUT BLANK · WIDTH × LENGTH × THICKNESS'));
  assert.ok(diagram.includes('"Cut blank": [{ mark: "B", label: "Blank width" }, { mark: "L", label: "Blank length" }, { mark: "T", label: "Blank thickness" }]'));
  assert.ok(diagram.includes('label="B" tx={161} ty={54}'));
  assert.ok(diagram.includes('label="L" tx={288} ty={150}'));
  assert.ok(diagram.includes('label="T" tx={548} ty={151}'));
  // Custom and Other shapes disclose that their outlines are envelope sketches, not exact profiles.
  assert.ok(diagram.includes('CUSTOM SECTION · ENVELOPE ONLY'));
  assert.ok(diagram.includes('PROFILE GEOMETRY'));
  assert.ok(diagram.includes('NOT DEFINED'));
  assert.ok(!diagram.includes('M88 98 H218 V124 H187'));
  assert.ok(diagram.includes('GENERIC STOCK ENVELOPE'));
  assert.ok(diagram.includes('GENERIC ENVELOPE ONLY · SELECT A SPECIFIC PROFILE WHERE POSSIBLE'));
  assert.ok(inventory.includes('"Custom profile":{width:"B",height:"H",thickness:"T",length:"L"}'));
  assert.ok(inventory.includes('"Cut blank":{width:"B",length:"L",thickness:"T"}'));
  assert.ok(diagram.includes('END VIEW (A × A)'));
  // Flat bar has independent B width and T thickness; sheet/plate types use plan and edge views.
  assert.ok(diagram.includes('label="B" tx={160} ty={91}'));
  assert.ok(diagram.includes('label="T" tx={281} ty={153}'));
  assert.ok(diagram.includes('PLAN VIEW'));
  assert.ok(diagram.includes('label="W"'));
  assert.ok(diagram.includes('label="L"'));
  assert.ok(diagram.includes('EDGE VIEW'));
  // Coil shows OD/ID on the wound face, W on axial width, and a separate strip-gauge detail.
  assert.ok(diagram.includes('shape === "Coil"'));
  assert.ok(diagram.includes('MAGNIFIED STRIP EDGE'));
  assert.ok(diagram.includes('label="OD"'));
  assert.ok(diagram.includes('label="ID"'));
  assert.ok(diagram.includes('<Dim x1={254} y1={64} x2={254} y2={220} label="OD"'));
  assert.ok(diagram.includes('<Dim x1={126} y1={142} x2={194} y2={142} label="ID"'));
  assert.ok(diagram.includes('<Dim x1={260} y1={74} x2={260} y2={226} label="OD"'));
  assert.ok(diagram.includes('<Dim x1={117} y1={150} x2={203} y2={150} label="ID"'));
  // Hollow pipe/tube and square/rectangular hollow sections show wall boundaries and wall thickness.
  assert.ok(diagram.includes('shape === "Pipe" || shape === "Round tube"'));
  assert.ok(diagram.includes('shape === "Square tube"'));
  assert.ok(diagram.includes('shape === "Rectangular tube"'));
  assert.ok(diagram.includes('label="H"'));
  // Open and structural profiles use geometry-anchored A/B/T/S dimensions and separate L elevations.
  assert.ok(diagram.includes('shape === "Angle"'));
  assert.ok(diagram.includes('shape === "Channel"'));
  assert.ok(diagram.includes('<Dim x1={260} y1={82} x2={260} y2={116} label="S"'));
  assert.ok(diagram.includes('shape === "I-beam / H-beam"'));
  assert.ok(diagram.includes('shape === "T-section"'));
  assert.ok(diagram.includes('M80 64 H300 V98 H211 V216 H300 V250 H80 V216 H169 V98 H80 Z'));
  assert.ok(diagram.includes('<Dim x1={169} y1={157} x2={211} y2={157} label="T"'));
  assert.ok(diagram.includes('<Dim x1={54} y1={64} x2={54} y2={98} label="S"'));
  assert.ok(diagram.includes('className="material-shape-length-view"'));
  // Billet/bloom, slab, cast/forged envelope, mesh and custom-profile cases all have dedicated views.
  assert.ok(diagram.includes('shape === "Billet" || shape === "Bloom"'));
  assert.ok(diagram.includes('if (shape === "Slab")'));
  assert.ok(diagram.includes('const minX = irregular ? 72 : stepped ? 78 : 82'));
  assert.ok(diagram.includes('shape === "Perforated sheet"'));
  assert.ok(diagram.includes('shape === "Chequered plate"'));
  assert.ok(diagram.includes('shape === "Expanded metal / mesh"'));
  assert.ok(diagram.includes('L104 88 L130 112'));
  assert.ok(diagram.includes('shape === "Chequered plate" ? <>'));
  assert.ok(diagram.includes('label="T" tx={548} ty={155}'));
  assert.ok(diagram.includes('shape === "Custom profile"'));
  assert.ok(diagram.includes('ENVELOPE REFERENCE ONLY'));
  assert.ok(diagram.includes('viewBox="0 0 560 300"'));
  assert.ok(styles.includes(".material-shape-diagram-canvas svg"));
  assert.ok(styles.includes(".material-shape-dimension-key"));
});

test("new/edit amount fields stay blank and remain editable with the mobile decimal keyboard", () => {
  assert.ok(quickCreate.includes('const [rate,setRate]=useState("")'));
  assert.ok(quickCreate.includes('type="text" inputMode="decimal" value={rate}'));
  assert.ok(quickCreate.includes("setCategory(categories[0])"));
  assert.ok(componentMaster.includes('type="text" inputMode="decimal" value={componentPriceInput}'));
  for (const field of ["draft.ratePerPart","draft.actualRatePerPart","draft.paidAmount","draft.transportCost"]) {
    assert.ok(inlineEditor.includes('type="text" inputMode="decimal" value={' + field));
  }
});

test("Logo Studio counts actual distinct manufacturing pictograms rather than style combinations", () => {
  const entries = [...icons.matchAll(/\{glyph:"([^"]+)",label:"([^"]+)",application:"([^"]+)"\}/g)];
  const glyphs = new Set(entries.map(match=>match[1]));
  assert.ok(glyphs.size >= 97);
  assert.equal(glyphs.size, entries.length);
  assert.ok(iconStudio.includes("User-supplied process & operation illustrations"));
  assert.ok(iconStudio.includes("Additional engineering tool glyphs"));
  assert.ok(iconStudio.includes("USER_PROCESS_ICON_CATALOG.filter(item=>!item.referenceOnly)"));
  assert.ok(iconStudio.includes("Drilling / Boring"));
  assert.ok(iconStudio.includes("Gear Manufacturing"));
  assert.ok(icons.includes('glyph:"component-block"'));
  assert.ok(icons.includes('glyph:"material-stock"'));
});
