const PROCESS_CATEGORY_ICON_RULES: ReadonlyArray<RegExp> = [
  /material prep|raw stock|stock preparation|blank sizing|bar stock|sheet stock/,
  /cad|cam|capp|computer aided design|computer aided manufacturing/,
  /cnc programming|nc programming|toolpath|post process|g code|machine program/,
  /workhold|fixture|jig|vise|vice|clamp|chuck|locating/,
  /milling|mill\b|vmc|hmc|face milling|slot milling|end milling/,
  /turning|lathe|shaft turning|cnc turn|boring bar turning/,
  /deep hole|gun drill|super drill|bta drill|trepan/,
  /drill|drilling|spot drill|counter drill/,
  /boring|line bore|precision bore/,
  /ream|reaming/,
  /tapping|tap\b|thread cutting/,
  /thread roll|thread rolling|thread form/,
  /grind|honing|lapping|superfinish/,
  /gear|hobb|spline|tooth cutting/,
  /broach|broaching/,
  /wire edm|sink(er|ing) edm|edm|spark erosion|electrical discharge/,
  /laser/, /plasma/, /water ?jet/, /saw|sawing|band saw|bandsaw|cut-off saw/,
  /bend|press brake|folding/, /shear|shearing/, /roll form|roll-form/,
  /fabricat|forming|pressing|stamping|forging|deep draw|sheet metal/, /weld|braz|solder|joining/,
  /heat treat|hardening|tempering|anneal|quench/,
  /coat|plating|anodiz|paint|powder coat|surface treatment/,
  /finishing|polish|buff|surface finish|superfinish/,
  /deburr|edge break|edge finish|chamfer|burr removal/,
  /marking|laser mark|engrave|identification|serializ|label/,
  /inspect|metrology|measurement|cmm|gauging|dimensional check/,
  /quality|qc\b|quality control|statistical process/,
  /clean|washing|ultrasonic clean|degreas/,
  /assembl|fitment|installation|fastening|torque/,
  /pack|packaging|crating/,
  /dispatch|delivery|shipping|logistics|transport/,
];

export function resolveProcessCategoryIconIndex(label: string, category = ""): number | undefined {
  const value = String(label || "") + " " + String(category || "");
  const normalized = value.toLowerCase().replace(/[_/.-]+/g, " ").replace(/\s+/g, " ").trim();
  if (!normalized) return undefined;
  const found = PROCESS_CATEGORY_ICON_RULES.findIndex((pattern) => pattern.test(normalized));
  return found < 0 ? undefined : found;
}

export function ProcessCategoryAtlasIcon({
  index, label, className = "",
}: { index: number; label: string; className?: string }) {
  const column = index % 6;
  const row = Math.floor(index / 6);
  return (
    <span
      className={"ax-hd-process-category-icon " + className.trim()}
      role="img"
      aria-label={label}
      title={label}
      style={{
        display: "block", width: "100%", height: "100%", minWidth: 0, minHeight: 0, boxSizing: "border-box", overflow: "hidden",
        borderRadius: "inherit", backgroundColor: "#f3f7f8", aspectRatio: "1 / 1", transform: "scale(1.35)", transformOrigin: "center",
        backgroundImage: 'url("/aximach-icons/process-category-icons.webp")',
        backgroundRepeat: "no-repeat",
        backgroundPosition: (column * 20) + "% " + (row * 20) + "%",
        backgroundSize: "600% 600%", imageRendering: "auto",
      }}
    />
  );
}
