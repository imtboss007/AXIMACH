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

test("Material Directory uses compact radio-list stock selection and live dimension-labelled SVG diagrams", () => {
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
  for (const shape of ["Sheet","Plate","Coil","Pipe","Round tube","Square tube","Rectangular tube","Angle","Channel","I-beam / H-beam","T-section","Billet","Bloom","Slab"]) {
    assert.ok(inventory.includes('"'+shape+'"'), "shape option must remain available: "+shape);
  }
  assert.ok(styles.includes(".material-shape-picker-options"));
  assert.ok(styles.includes("max-height:min(82dvh,720px)"));
  assert.ok(styles.includes("@media(max-width:640px)"));
  assert.ok(styles.includes(".material-shape-picker-radio"));
  assert.ok(inventory.includes('import MaterialShapeDiagram from "./MaterialShapeDiagram"'));
  assert.ok(inventory.includes('<MaterialShapeDiagram shape={materialDraft.shapeType||"Round bar"} unit={materialDraft.dimensionUnit||"mm"}/>'));
  assert.ok(inventory.includes('MATERIAL_DIMENSION_MARKS[materialDraft.shapeType||"Round bar"][dimension.key]+" — "'));
  assert.ok(inventory.includes('"I-beam / H-beam":{height:"A",flangeWidth:"B",webThickness:"T",flangeThickness:"S",length:"L"}'));
  assert.ok(inventory.includes('"I-beam / H-beam":[{key:"height",label:"Overall height (mm)"},{key:"flangeWidth",label:"Flange width (mm)"},{key:"webThickness",label:"Web thickness (mm)"},{key:"flangeThickness",label:"Flange thickness (mm)"},{key:"length",label:"Length (mm)"}]'));
  assert.ok(diagram.includes('aria-label={shape+" cross-section with dimension arrows"}'));
  assert.ok(diagram.includes('"I-beam / H-beam":[{mark:"A",label:"Overall height"},{mark:"B",label:"Flange width"},{mark:"T",label:"Web thickness"},{mark:"S",label:"Flange thickness"},{mark:"L",label:"Length"}]'));
  assert.ok(diagram.includes('"Round bar":[{mark:"D",label:"Diameter"},{mark:"L",label:"Stock length"}]'));
  assert.ok(diagram.includes('"Pipe":[{mark:"OD",label:"Outside diameter"},{mark:"ID",label:"Inside diameter"},{mark:"L",label:"Length"}]'));
  // I/H-beam engineering geometry: B spans both flange edges; A spans total depth;
  // T crosses the web horizontally; S spans one flange vertically; L is separate.
  assert.ok(diagram.includes('M80 64 H300 V98 H211 V216 H300 V250 H80 V216 H169 V98 H80 Z'));
  assert.ok(diagram.includes('<line x1="80" y1="42" x2="300" y2="42"'));
  assert.ok(diagram.includes('<line x1="326" y1="64" x2="326" y2="250"'));
  assert.ok(diagram.includes('<line x1="169" y1="157" x2="211" y2="157"'));
  assert.ok(diagram.includes('<line x1="54" y1="64" x2="54" y2="98"'));
  assert.ok(diagram.includes('className="material-shape-length-view"'));
  assert.ok(diagram.includes('<text x="452" y="77" className="material-shape-view-title">LENGTH VIEW</text>'));
  assert.ok(diagram.includes('viewBox="0 0 560 290"'));
  assert.ok(!diagram.includes('dim(shape==="Angle"?198:shape==="Channel"?208:267'));
  assert.ok(diagram.includes('dim(180,124,223,124,"T",199,112)'));
  assert.ok(!diagram.includes('shape==="Angle"?198:shape==="Channel"?208:267'));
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
