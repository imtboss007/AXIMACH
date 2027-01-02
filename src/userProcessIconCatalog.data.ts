/* Generated from the user's 30 AXIMACH manufacturing icon sheets. */
import { USER_PROCESS_ICON_ROWS_1 } from "./userProcessIconCatalog.rows-1";
import { USER_PROCESS_ICON_ROWS_2 } from "./userProcessIconCatalog.rows-2";
import { USER_PROCESS_ICON_ROWS_3 } from "./userProcessIconCatalog.rows-3";
import { USER_PROCESS_ICON_ROWS_4 } from "./userProcessIconCatalog.rows-4";

export type UserProcessIcon = {
  id: string; name: string; sourceSheet: string; category: string;
  sheet: string; row: number; column: number; columns: number; rows: number;
  priority: number; aliases: string[]; tags: string[]; referenceOnly?: boolean;
};

const CATEGORY_BY_SOURCE_SHEET: Record<string, string> = {
  "1":"Industrial Automation & Material Handling",
  "2":"Material Preparation & Stock Processing",
  "3":"Industrial Cleaning",
  "4":"Assembly Operations",
  "5":"Inspection & Metrology",
  "6":"Finishing, Deburring & Polishing",
  "7":"Surface Treatment & Coating",
  "8":"Heat Treatment & Metallurgical",
  "9":"Welding & Fabrication",
  "10":"Forming & Pressing",
  "11":"Sheet Metal Operations — Part 1",
  "12":"Sheet Metal Operations — Part 2",
  "13":"Sawing Operations",
  "14":"Laser, Plasma & Waterjet Cutting",
  "15":"EDM & Machining Operations",
  "16":"Broaching & Shaping",
  "17":"Gear Machining",
  "18":"Honing & Lapping",
  "19":"Grinding Operations",
  "20":"Tapping & Threading",
  "21":"Reaming Operations",
  "22":"Boring Operations",
  "23":"Drilling Operations",
  "24":"Turning Operations",
  "25":"Milling Operations",
  "26ref":"Complete Manufacturing Operation Library",
  "27m":"Milling Operation Icons",
  "27t":"Turning Operation Icons",
  "28g1":"Grinding Operation Icons",
  "28g2":"Other Grinding Icons",
  "28s":"Thread Standard Reference Icons",
  "28t":"Tapping Operation Icons",
  "29":"Manufacturing Process Directory",
  "30ref":"Machine Directory — Manual, Conventional & CNC"
};

const rows = [
  ...USER_PROCESS_ICON_ROWS_1,
  ...USER_PROCESS_ICON_ROWS_2,
  ...USER_PROCESS_ICON_ROWS_3,
  ...USER_PROCESS_ICON_ROWS_4
];

export const USER_PROCESS_ICON_CATALOG: UserProcessIcon[] = rows.map(
  ([id, name, sourceSheet, row, column, priority, aliases, referenceOnly]) => {
    const category = CATEGORY_BY_SOURCE_SHEET[sourceSheet] || "Manufacturing";
    return {
      id, name, sourceSheet, category, sheet: "all", row, column,
      columns: 32, rows: 29, priority, aliases: [...aliases],
      tags: [category, name, ...aliases],
      ...(referenceOnly ? { referenceOnly: true } : {})
    };
  }
);

export const USER_PROCESS_ICON_SOURCES = [{
  sheet: "all",
  title: "Complete AXIMACH User-Supplied Process Icon Atlas",
  path: "src/assets/manufacturing-process-icons.webp",
  entryCount: rows.length,
  columns: 32,
  rows: 29,
  tileWidth: 48,
  tileHeight: 30
}] as const;
