const PROCESS_CATEGORY_ICON_INDEX: ReadonlyArray<{ id: string; pattern: RegExp }> = [
  { id: "material-preparation", pattern: /material prep|raw stock|stock preparation|blank sizing|bar stock|sheet stock/ },
  { id: "cad-cam-capp", pattern: /cad|cam|capp|computer aided design|computer aided manufacturing/ },
  { id: "cnc-programming", pattern: /cnc programming|nc programming|toolpath|post process|g code|machine program/ },
  { id: "workholding-fixturing", pattern: /workhold|fixture|jig|vise|vice|clamp|chuck|locating/ },
  { id: "milling", pattern: /milling|mill|vmc|hmc|face milling|slot milling|end milling/ },
  { id: "turning", pattern: /turning|lathe|shaft turning|cnc turn|boring bar turning/ },
  { id: "super-drilling", pattern: /deep hole|gun drill|super drill|bta drill|trepan/ },
  { id: "drilling", pattern: /drill|drilling|spot drill|counter drill/ },
  { id: "boring", pattern: /boring|line bore|precision bore/ },
  { id: "reaming", pattern: /ream|reaming/ },
  { id: "tapping", pattern: /tapping|tap|thread cutting/ },
  { id: "thread-rolling", pattern: /thread roll|thread rolling|thread form/ },
  { id: "grinding", pattern: /grind|honing|lapping|superfinish/ },
  { id: "gear-machining", pattern: /gear|hobb|spline|tooth cutting/ },
  { id: "broaching", pattern: /broach|broaching/ },
  { id: "edm", pattern: /wire edm|sink(er|ing) edm|edm|spark erosion|electrical discharge/ },
  { id: "laser-cutting", pattern: /laser/ },
  { id: "plasma-cutting", pattern: /plasma/ },
  { id: "waterjet-cutting", pattern: /water ?jet/ },
  { id: "sawing", pattern: /saw|sawing|band saw|bandsaw|cut-off saw/ },
  { id: "bending-press-brake", pattern: /bend|press brake|folding/ },
  { id: "shearing", pattern: /shear|shearing/ },
  { id: "roll-forming", pattern: /roll form|roll-form/ },
  { id: "forming-pressing", pattern: /forming|pressing|stamping|forging|deep draw/ },
  { id: "welding", pattern: /weld|braz|solder|joining/ },
  { id: "heat-treatment", pattern: /heat treat|hardening|tempering|anneal|quench/ },
  { id: "surface-coating", pattern: /coat|plating|anodiz|paint|powder coat|surface treatment/ },
  { id: "finishing", pattern: /finishing|polish|buff|surface finish|superfinish/ },
  { id: "deburring-edge-finish", pattern: /deburr|edge break|edge finish|chamfer|burr removal/ },
  { id: "marking-identification", pattern: /marking|marking|laser mark|engrave|identification|serializ|label/ },
  { id: "inspection-metrology", pattern: /inspect|metrology|measurement|cmm|gauging|dimensional check/ },
  { id: "quality-control", pattern: /quality|qc|quality control|statistical process/ },
  { id: "cleaning", pattern: /clean|washing|ultrasonic clean|degreas/ },
  { id: "assembly", pattern: /assembl|fitment|installation|fastening|torque/ },
  { id: "packing", pattern: /pack|packaging|crating/ },
  { id: "dispatch-delivery", pattern: /dispatch|delivery|shipping|logistics|transport/ },
];

export function resolveProcessCategoryIconIndex(label: string, category = ""): number | undefined {
  const value = `${label || ""} ${category || ""}`
    .toLowerCase()
    .replace(/[_/.-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!value) return undefined;
  const found = PROCESS_CATEGORY_ICON_INDEX.findIndex((entry) => entry.pattern.test(value));
  return found < 0 ? undefined : found;
}

export function ProcessCategoryAtlasIcon({
  index,
  label,
  className = "",
}: {
  index: number;
  label: string;
  className?: string;
}) {
  const column = index % 6;
  const row = Math.floor(index / 6);
  const backgroundPosition = `${column * 20}% ${row * 20}%`;

  return (
    <span
      className={`ax-hd-process-category-icon ${className}`.trim()}
      role="img"
      aria-label={label}
      title={label}
      style={{
        backgroundImage: 'url("/aximach-icons/process-category-icons.webp")',
        backgroundPosition,
        backgroundSize: "600% 600%",
      }}
    />
  );
}
