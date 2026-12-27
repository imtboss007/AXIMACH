import type { CSSProperties } from "react";
import type { UserProcessIcon } from "./userProcessIconCatalog.data";
import { USER_PROCESS_ICON_SPRITE_URL } from "./userProcessIconCatalog";

/** Crops one exact 64×40 user-supplied process illustration from the bundled 32×29 sprite. */
export function ProcessAtlasIcon({ entry, className = "", title }: { entry: UserProcessIcon; className?: string; title?: string }) {
  const x = entry.columns > 1 ? (entry.column / (entry.columns - 1)) * 100 : 0;
  const y = entry.rows > 1 ? (entry.row / (entry.rows - 1)) * 100 : 0;
  const style: CSSProperties = {
    backgroundImage: `url("${USER_PROCESS_ICON_SPRITE_URL}")`,
    backgroundSize: `${entry.columns * 100}% ${entry.rows * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
    backgroundRepeat: "no-repeat"
  };
  return <span className={`ax-user-process-icon ${className}`.trim()} style={style} role="img" aria-label={title || entry.name} title={title || entry.name} />;
}
