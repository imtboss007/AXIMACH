import { useEffect, useId, useState } from "react";
import type { ProcessArtworkRecord } from "./manufacturingData";
import { activeRows, useManufacturingData } from "./manufacturingData";
import { renderToStaticMarkup } from "react-dom/server";
import { classifyProcessArtworkKind } from "./processArtworkClassifier.mjs";
import { findManufacturingProcessIcon, findUserProcessIconById } from "./userProcessIconCatalog";
import { ProcessAtlasIcon } from "./ProcessAtlasIcon";
import { ProcessLibraryIcon, ProcessZipLibraryIcon } from "./ProcessIconLibrary";
import { findProcessIconLibraryItemById, suggestProcessIconLibraryItem } from "./processIconLibrary.data";
import { ProcessCategoryAtlasIcon, resolveProcessCategoryIconIndex } from "./ProcessCategoryAtlasIcon";
import { MECHANICAL_ICON_INVENTORY, MechanicalIconGlyph } from "./MechanicalOperationIcon";

type ArtKind =
  | "vmc" | "lathe" | "grinder" | "edm" | "laserCutter" | "laserHead" | "weldStation" | "weldTorch"
  | "press" | "hydraulicPress" | "brake" | "plasma" | "waterjet" | "router" | "injectionMolding" | "pressTool" | "furnace" | "coatingGun" | "cmm" | "inspection" | "robot"
  | "forklift" | "conveyor" | "freight" | "package" | "microscope" | "profilometer" | "spectrometer" | "hmc" | "fiveAxis" | "swiss" | "surfaceGrinder" | "cylGrinder" | "gearGrinder"
  | "hardness" | "caliper" | "micrometer" | "heightGauge" | "gaugeBlock" | "anodizing" | "plating"
  | "paintBooth" | "quench" | "ultrasonic" | "shotBlast" | "additive" | "foundry" | "forging"
  | "stamping" | "hydraulicPump" | "coolantPump" | "compressor" | "pump" | "motor" | "bearing" | "gear" | "shaft" | "fixtureJig"
  | "fastener" | "valve" | "stock" | "component" | "drill" | "spotDrill" | "gunDrill" | "reamer"
  | "tap" | "threadMill" | "boring" | "counterbore" | "countersink" | "endMill" | "faceMill"
  | "ballMill" | "slotMill" | "chamfer" | "insert" | "grooving" | "parting" | "knurl" | "broach"
  | "hob" | "saw" | "grindingWheel" | "honing" | "lapping" | "assembly" | "torque" | "drillTap" | "cncPunch" | "generic";

function artworkNormalise(value: string): string {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
function processFamilyForArtwork(value: string): string {
  const name = artworkNormalise(value);
  if (/turn|lathe/.test(name)) return "CNC Turning";
  if (/vmc|milling|mill|machining center/.test(name)) return "VMC / Milling";
  if (/drill|boring|ream|tap|thread/.test(name)) return "Drilling / Boring";
  if (/edm|spark erosion/.test(name)) return "Wire EDM";
  if (/grind|honing|lapping/.test(name)) return "Grinding / Honing / Lapping";
  if (/gear|hobb|spline/.test(name)) return "Gear Manufacturing";
  if (/saw|laser|plasma|waterjet|shear|cut/.test(name)) return "Sawing / Cutting";
  if (/form|bend|press|sheet metal|stamp/.test(name)) return "Forming / Sheet Metal";
  if (/weld|braz|solder/.test(name)) return "Welding / Joining";
  if (/heat treat|hardening|tempering|anneal/.test(name)) return "Heat Treatment";
  if (/coat|plating|anod|paint|polish|blast|clean/.test(name)) return "Surface Finish / Coating";
  if (/inspect|quality|metrology|cmm|measure|test|hardness/.test(name)) return "Inspection / Metrology / Testing";
  if (/assembl|fasten|riveting|torque/.test(name)) return "Assembly / Fastening";
  if (/foundry|forging|casting/.test(name)) return "Foundry / Forging / Casting";
  if (/additive|3d print/.test(name)) return "Additive Manufacturing";
  if (/transport|dispatch|shipping|logistic|delivery/.test(name)) return "Transport / Dispatch";
  if (/pack|packing/.test(name)) return "Packaging";
  if (/material|stock|handling|warehouse|forklift|conveyor/.test(name)) return "Material Handling / Warehousing";
  if (/robot|automation|machine|cnc/.test(name)) return "Machine Tools / Automation";
  if (/bearing|shaft|fastener|valve|pump|motor|component/.test(name)) return "Industrial Components";
  if (/coolant|hydraulic|compressor|utility/.test(name)) return "Plant Utilities";
  return "General";
}
function readIconAssignmentStore(): Record<string, { iconName?: string; customAsset?: string }> {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(window.localStorage.getItem("aximach.icon-assignments.v1") || "{}"); }
  catch { return {}; }
}

function ArtworkSvg({ label, category, id }: { label: string; category?: string; id: string }) {
  const kind = classifyProcessArtworkKind(label, category) as ArtKind;
  const steel = "url(#" + id + "-steel)";
  const dark = "url(#" + id + "-dark)";
  const cyan = "url(#" + id + "-cyan)";
  const glass = "url(#" + id + "-glass)";
  const machineKinds: ArtKind[] = [
    "vmc","hmc","fiveAxis","lathe","swiss","grinder","surfaceGrinder","cylGrinder","gearGrinder","edm","laserCutter","weldStation","press","hydraulicPress","brake","plasma","waterjet","router","injectionMolding","furnace","cmm","robot",
    "forklift","conveyor","freight","package","anodizing","plating","paintBooth","quench","ultrasonic",
    "shotBlast","additive","foundry","forging","stamping","hydraulicPump","coolantPump","compressor","pump","motor"
  ];
  const machine = machineKinds.includes(kind);
  return <svg xmlns="http://www.w3.org/2000/svg" className="pd-art-svg" viewBox="0 0 140 108" width="140" height="108" role="presentation" aria-hidden="true">
    <defs>
      <linearGradient id={id + "-steel"} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4f8fb"/><stop offset=".22" stopColor="#b8cbd5"/><stop offset=".58" stopColor="#68869a"/><stop offset="1" stopColor="#253e52"/>
      </linearGradient>
      <linearGradient id={id + "-dark"} x1="0" y1="0" x2=".9" y2="1">
        <stop offset="0" stopColor="#58768a"/><stop offset="1" stopColor="#14293b"/>
      </linearGradient>
      <linearGradient id={id + "-cyan"} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#aafff6"/><stop offset=".45" stopColor="#41d0df"/><stop offset="1" stopColor="#167da9"/>
      </linearGradient>
      <linearGradient id={id + "-glass"} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d6fbff" stopOpacity=".95"/><stop offset="1" stopColor="#217da5" stopOpacity=".3"/>
      </linearGradient>
      <filter id={id + "-shadow"} x="-35%" y="-40%" width="170%" height="190%"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>
    <ellipse cx="70" cy="93" rx="50" ry="7" fill="#061521" opacity=".42" filter={"url(#" + id + "-shadow)"}/>
    {machine ? <path d="m15 82 54-20 64 11-55 23Z" fill="#142b3d" stroke="#638296" strokeWidth="1.3"/> : null}

    {kind === "drillTap" ? <>
      <path d="m19 84 48 8 58-20-48-8Z" fill="#152f43" stroke="#64869a" strokeWidth="1.4"/>
      <path d="m19 84 48 8v7l-48-8Z" fill="#213c51" stroke="#7894a6"/>
      <path d="m67 92 58-20v7L67 99Z" fill="#10283b" stroke="#55788d"/>
      <path d="m39 29 15-9 16 3-15 10Z" fill="#e4edf2" stroke="#829aaa"/>
      <path d="m39 29 16 4v36l-16-4Z" fill={steel} stroke="#9bb3c0"/>
      <path d="m55 33 15-10v36L55 69Z" fill={dark} stroke="#7b97a8"/>
      <path d="m45 34 5 2-2 27-5-1Z" fill="#2b4b60"/>
      <path d="m44 40 13-6m-14 15 13-6m-13 14 13-6" stroke="#dce8ef" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="m87 20 16 4-3 15-4 29-8 12-8-13 5-29Z" fill={steel} stroke="#e2ecf1" strokeWidth="1.6"/>
      <path d="m85 39 16 4-8 24-8-7Z" fill="#35566d"/>
      <path d="m82 46 19 5m-21 4 18 5m-20 3 16 5" stroke="#e7f0f4" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="m80 78 9 12 12-9" fill="none" stroke="#c7d7df" strokeWidth="2"/>
      <circle cx="116" cy="25" r="4" fill={cyan}/><circle cx="27" cy="77" r="3" fill={cyan}/>
    </> : null}
    {kind === "cncPunch" ? <>
      <path d="m12 82 94 11 24-14-95-11Z" fill="#173247" stroke="#6e8da0" strokeWidth="1.4"/>
      <path d="m12 82 94 11v7L12 89Z" fill="#243f54" stroke="#7c98a9"/>
      <path d="m106 93 24-14v7l-24 14Z" fill="#10283b" stroke="#55758b"/>
      <path d="m27 31 18-10 84 9-18 11Z" fill="#e4edf2" stroke="#829aaa"/>
      <path d="M27 31 111 41v12L27 43Z" fill={steel} stroke="#a7bdc9"/>
      <path d="m111 41 18-11v12l-18 11Z" fill={dark} stroke="#7995a6"/>
      <path d="m39 41 13 2v37l-13-2Zm66 8 13 2v37l-13-2Z" fill={dark} stroke="#b7cad4"/>
      <path d="m55 47 48 6v8l-48-6Z" fill="#6f8b9d" stroke="#d9e6ed"/>
      <path d="m73 55 13 2v18l-13-2Z" fill="#e1ebf0" stroke="#6c8799"/>
      <path d="m76 75 7 1-3 9-7-1Z" fill={cyan}/>
      <path d="m24 75 81 10" stroke="#d9e7ee" strokeWidth="2"/>
      <circle cx="91" cy="81" r="4" fill="#0d2638" stroke={cyan} strokeWidth="1.5"/>
    </> : null}
    {kind === "vmc" ? <>
      <path d="m30 27 18-11 63 8-19 12Z" fill="#dce8ee" stroke="#718c9e"/>
      <path d="M30 27 92 36v44l-62-9Z" fill={steel} stroke="#a7bdc9" strokeWidth="1.5"/>
      <path d="m92 36 19-12v44L92 80Z" fill={dark} stroke="#7896a8"/>
      <path d="m40 35 42 6v28l-42-6Z" fill="#172e41" stroke="#e4eef3" strokeWidth="2"/>
      <path d="m45 40 32 5v20l-32-5Z" fill={glass} stroke="#70d0dd"/>
      <path d="m63 19 9 1v17l-9-1Z" fill="#405d72" stroke="#d7e6ec"/>
      <path d="m66 37 4 1v14l-4 6Z" fill="#e8f1f5" stroke="#58758a"/>
      <path d="m50 68 30 4-5 6-30-4Z" fill="#93adba" stroke="#d9e6ec"/>
      <circle cx="98" cy="75" r="3" fill={cyan}/>
    </> : null}

    {kind === "hmc" ? <>
      <path d="m25 31 18-11 85 8-18 12Z" fill="#e2ebf0" stroke="#718b9d"/>
      <path d="M25 31 110 40v40l-85-9Z" fill={steel} stroke="#9fb6c3"/>
      <path d="m110 40 18-12v40L110 80Z" fill={dark} stroke="#7d98a9"/>
      <path d="m36 43 37 4v24l-37-4Z" fill="#183247" stroke="#d3e1e8" strokeWidth="2"/>
      <circle cx="56" cy="55" r="9" fill="#b8cbd5" stroke="#dce8ed" strokeWidth="2"/><circle cx="56" cy="55" r="3" fill="#21394c"/>
      <path d="m77 49 27 3v9l-27-3Z" fill="#819aaa" stroke="#dce8ed"/>
      <path d="m98 47 12 2v15l-12-2Z" fill="#243f53"/>
      <path d="m39 74 65 7" stroke={cyan} strokeWidth="2"/>
    </> : null}
    {kind === "fiveAxis" ? <>
      <path d="m24 79 94 11-23 12-94-12Z" fill="#193448" stroke="#829bab"/>
      <path d="m39 29 18-11 69 8-18 12Z" fill="#e0eaf0" stroke="#7a95a6"/>
      <path d="M39 29 108 38v35l-69-8Z" fill={steel} stroke="#9fb6c3"/>
      <path d="m108 38 18-12v35l-18 12Z" fill={dark}/>
      <path d="m53 41 40 5v21l-40-5Z" fill="#172f43" stroke="#d9e7ed" strokeWidth="2"/>
      <path d="m61 66 24-13 15 9-24 14Z" fill="#9eb5c2" stroke="#e5eef2"/>
      <path d="m67 47 8-5 14 7-8 7Z" fill={cyan}/>
      <path d="m74 17 10 2-6 21-10-1Z" fill="#dbe7ed" stroke="#718b9b"/>
      <path d="m77 39 6 1-4 13-6-2Z" fill="#435f74"/>
    </> : null}
    {kind === "swiss" ? <>
      <path d="m22 39 20-12 96 10-20 13Z" fill="#e2ebf0" stroke="#718b9d"/>
      <path d="M22 39 118 50v28L22 67Z" fill={steel} stroke="#a6bbc8"/>
      <path d="m118 50 20-13v28l-20 13Z" fill={dark} stroke="#8ba6b7"/>
      <path d="m35 43 24 3v19l-24-3Z" fill="#233d52"/>
      <circle cx="66" cy="58" r="10" fill="#273f51" stroke="#dce9f0" strokeWidth="2"/><circle cx="66" cy="58" r="4" fill="#a9c0cc"/>
      <path d="m76 55 49 6 0 5-49-6Z" fill="#d9e5eb" stroke="#536f82"/>
      <path d="m113 51 8 1v15l-8-1Z" fill="#253e52"/>
      <path d="m28 71 92 10" stroke={cyan} strokeWidth="2"/>
    </> : null}
    {kind === "lathe" ? <>
      <path d="m22 34 18-11 86 9-18 12Z" fill="#e2ebf0" stroke="#6e8799"/>
      <path d="M22 34 108 43v34l-86-9Z" fill={steel} stroke="#a6bbc8"/>
      <path d="m108 43 18-11v34l-18 11Z" fill={dark} stroke="#8ba6b7"/>
      <path d="m34 41 14-6 13 2-14 7Z" fill="#233d52"/>
      <ellipse cx="69" cy="54" rx="14" ry="12" fill="#273f51" stroke="#dce9f0" strokeWidth="2"/>
      <ellipse cx="69" cy="54" rx="7.5" ry="6.5" fill="#839cab" stroke="#c5d6df"/>
      <circle cx="69" cy="54" r="2.6" fill="#1a3041"/>
      <path d="m83 51 24 3v7l-24-3Z" fill="#c1d1da" stroke="#587487"/>
      <path d="m91 47 8 1-1 14-8-1Z" fill="#293f51"/>
      <path d="m30 72 82 9" stroke={cyan} strokeWidth="1.6"/>
    </> : null}

    {kind === "grinder" ? <>
      <path d="m22 76 97 11-25 12-97-12Z" fill="#203a4e" stroke="#8099a9"/>
      <path d="m34 37 17-10 47 5-17 11Z" fill="#d8e5eb" stroke="#7894a6"/>
      <path d="M34 37 81 43v31l-47-6Z" fill={dark} stroke="#8ca7b6"/>
      <path d="m81 43 17-11v30L81 74Z" fill="#294356" stroke="#7691a3"/>
      <circle cx="96" cy="51" r="11" fill="#cbdbe2" stroke="#58778d" strokeWidth="2"/>
      <circle cx="96" cy="51" r="4.5" fill="#415e73"/>
      <path d="m47 69 29 4-4 5-29-3Z" fill="#8ba4b3"/>
      <path d="m52 55 27 4" stroke={cyan} strokeWidth="2"/>
    </> : null}

    {kind === "surfaceGrinder" ? <>
      <path d="m20 78 108 12-24 12L-4 90Z" fill="#1c3549" stroke="#8199aa"/>
      <path d="m39 28 15-9 58 6-16 10Z" fill="#e1ebf0" stroke="#8098a8"/>
      <path d="M39 28 96 35v39l-57-7Z" fill={steel} stroke="#a6bbc8"/>
      <path d="m96 35 16-10v39L96 74Z" fill={dark}/>
      <path d="m51 39 35 4v22l-35-4Z" fill="#172f43" stroke="#d8e6ec" strokeWidth="2"/>
      <circle cx="92" cy="46" r="10" fill="#d2e0e7" stroke="#557286" strokeWidth="2"/><circle cx="92" cy="46" r="3" fill="#314d62"/>
      <path d="m28 72 75 8" stroke={cyan} strokeWidth="2"/>
    </> : null}
    {kind === "cylGrinder" ? <>
      <path d="m20 77 107 12-25 12L-5 89Z" fill="#1c3549" stroke="#8199aa"/>
      <path d="m29 44 16-9 75 9-17 10Z" fill="#dce8ee" stroke="#718c9e"/>
      <path d="M29 44 103 54v23L29 67Z" fill={steel} stroke="#a6bbc8"/>
      <path d="m103 54 17-10v23l-17 10Z" fill={dark}/>
      <circle cx="44" cy="53" r="9" fill="#2a465b" stroke="#dce8ed" strokeWidth="2"/>
      <path d="m54 51 41 6v7l-41-6Z" fill="#d4e1e8" stroke="#637f91"/>
      <circle cx="107" cy="53" r="11" fill="#d0dfe6" stroke="#607e91" strokeWidth="2"/>
      <path d="m54 70 44 5" stroke={cyan} strokeWidth="2"/>
    </> : null}
    {kind === "gearGrinder" ? <>
      <path d="m23 79 105 11-23 12L0 91Z" fill="#1d3549" stroke="#819bab"/>
      <path d="m35 41 17-10 65 7-17 12Z" fill="#dce8ee" stroke="#728d9e"/>
      <path d="M35 41 100 50v30l-65-8Z" fill={steel} stroke="#9fb7c4"/>
      <path d="m100 50 17-12v30l-17 12Z" fill={dark}/>
      <path d="m53 60 19-12 18 4-20 13Z" fill="#c9d8e0" stroke="#6f8b9d"/>
      <path d="m53 60 19 5v18l-19-5Z" fill="#304d62"/>
      <path d="m72 65 18-13v18L72 83Z" fill="#6f8a9c"/>
      <circle cx="92" cy="43" r="9" fill="#d6e3e9" stroke="#526f83" strokeWidth="2"/>
      <path d="m53 83 42 5" stroke={cyan} strokeWidth="2"/>
    </> : null}
    {kind === "edm" ? <>
      <path d="m27 28 17-10 68 7-18 12Z" fill="#dce8ee" stroke="#7893a4"/>
      <path d="M27 28 94 37v43l-67-8Z" fill={steel} stroke="#9bb3c1"/>
      <path d="m94 37 18-12v43L94 80Z" fill={dark} stroke="#7895a6"/>
      <path d="m38 38 45 6v24l-45-6Z" fill="#193349" stroke="#b9d3df" strokeWidth="2"/>
      <path d="m44 43 33 4v15l-33-4Z" fill={glass}/>
      <path d="M65 19v28" stroke={cyan} strokeWidth="2.5" strokeDasharray="3 3"/>
      <path d="m58 65 17 2-5 7-17-2Z" fill="#c8d9e1"/>
      <circle cx="99" cy="74" r="2.5" fill={cyan}/>
    </> : null}

    {kind === "laserCutter" ? <>
      <path d="m15 78 112 12-25 12L-10 90Z" fill="#172f43" stroke="#819cab"/>
      <path d="M31 26h10v54H31zM105 31h10v50h-10z" fill={steel} stroke="#d4e2e9"/>
      <path d="m31 26 10-6 74 5-10 6Z" fill="#e3edf1" stroke="#7d98a9"/>
      <path d="m41 20 74 5v6l-74-5Z" fill="#819cac"/>
      <path d="m62 32 21 2v15l-21-2Z" fill="#213d52" stroke="#d6e6ec"/>
      <path d="m69 49 7 1-3 19h-5Z" fill="#b5c9d3"/>
      <path d="m72 68v12" stroke={cyan} strokeWidth="2.5"/>
      <path d="m62 80 10 5 10-4" stroke="#6de1e4" strokeWidth="1.8"/>
    </> : null}

    {kind === "laserHead" ? <>
      <path d="m49 17 34 8-10 16-28-8Z" fill={steel} stroke="#e4edf2" strokeWidth="1.5"/>
      <path d="m48 32 28 8-13 22-24-8Z" fill={dark} stroke="#91aaba"/>
      <path d="m45 53 18 6-6 18-17-6Z" fill="#d4e2e9" stroke="#637f92"/>
      <path d="m47 75 10 3-4 12-9-3Z" fill="#425e72"/>
      <path d="m48 90 7 2-4 8-6-2Z" fill={cyan}/>
      <path d="M42 102h35" stroke="#7edee3" strokeWidth="2" strokeLinecap="round"/>
      <path d="m80 23 19-8m-15 18 20 1" stroke="#87a2b2" strokeWidth="2"/>
    </> : null}

    {kind === "weldStation" || kind === "weldTorch" ? <>
      {kind === "weldStation" ? <path d="m18 86 98 10-24 10-98-11Z" fill="#1c3549" stroke="#829bab"/> : null}
      <path d="m45 23 17-12 19 11-13 16-17-4Z" fill={steel} stroke="#dce8ee" strokeWidth="2"/>
      <path d="m68 35 15 7-13 24-16-7Z" fill={dark} stroke="#c7d8e1"/>
      <path d="m67 63 13 5-7 19-12-5Z" fill="#c8d7df" stroke="#607d90"/>
      <path d="m70 84 7 3-3 11-7-3Z" fill="#506d82"/>
      <path d="m71 98 4 2 5-10-5-3Z" fill="#ffcf77"/>
      <path d="m77 96 13-9m-13 13 21-2m-18-11 9-12" stroke={cyan} strokeWidth="2.2" strokeLinecap="round"/>
      {kind === "weldStation" ? <path d="m36 80 70 8" stroke="#9cb3c1" strokeWidth="2"/> : null}
    </> : null}

    {kind === "hydraulicPress" ? <>
      <path d="m24 28 17-10 83 8-18 12Z" fill="#e1ebf0" stroke="#7893a4"/>
      <path d="M24 28 106 38v43l-82-9Z" fill={steel} stroke="#a2b9c5"/>
      <path d="m106 38 18-12v43l-18 12Z" fill={dark}/>
      <path d="m41 38 12 2v37l-12-2Zm54 6 12 1v36l-12-1Z" fill="#405f74"/>
      <path d="m52 42 47 5v9l-47-5Z" fill="#cbd9e0" stroke="#647f91"/>
      <path d="m68 55 16 2v17l-16-2Z" fill="#20394d" stroke="#e0eaf0"/>
      <path d="m38 74 70 8-8 7-70-8Z" fill="#97afbc"/>
    </> : null}
    {kind === "brake" ? <>
      <path d="m22 77 110 12-25 12L-3 89Z" fill="#1a3348" stroke="#829cac"/>
      <path d="m31 34 94 10v12l-94-10Z" fill="#e4edf1" stroke="#718c9e"/>
      <path d="M38 45v33m78-25v33" stroke={steel} strokeWidth="9"/>
      <path d="m42 72 72 8-14 8-72-8Z" fill="#536f83" stroke="#d8e5eb"/>
      <path d="m51 51 57 6-10 16-57-6Z" fill={dark} stroke="#a3bac7"/>
      <path d="m49 64 60 7" stroke={cyan} strokeWidth="2"/>
    </> : null}
    {kind === "plasma" ? <>
      <path d="m20 79 108 12-26 12L-6 91Z" fill="#1b3448" stroke="#839eae"/>
      <path d="m35 27 92 10v9l-92-10Z" fill="#e2ebf0" stroke="#7b95a5"/>
      <path d="M43 36v43m76-35v43" stroke={steel} strokeWidth="8"/>
      <path d="m69 39 23 3v17l-23-3Z" fill={dark} stroke="#c1d1da"/>
      <path d="m79 58 0 15-8 10 8 9 8-9-8-10" fill="none" stroke="#ffcc72" strokeWidth="2.5"/>
    </> : null}
    {kind === "waterjet" ? <>
      <path d="m19 79 112 12-27 12L-8 91Z" fill="#1c3548" stroke="#819bac"/>
      <path d="m32 29 96 10v8l-96-10Z" fill="#e1ebf0" stroke="#7b96a7"/>
      <path d="M39 37v45m80-37v45" stroke={steel} strokeWidth="8"/>
      <path d="m70 40 21 2v17l-21-2Z" fill={dark} stroke="#d0dce3"/>
      <path d="M81 58v27m-6-10 6 10 6-10" fill="none" stroke="#64d9e6" strokeWidth="2.5"/>
    </> : null}
    {kind === "router" ? <>
      <path d="m22 79 108 12-25 12L-3 91Z" fill="#1b3448" stroke="#819bac"/>
      <path d="m34 25 94 10v8l-94-10Z" fill="#e1ebf0" stroke="#7b96a7"/>
      <path d="M41 33v47m79-39v47" stroke={steel} strokeWidth="8"/>
      <path d="m67 37 26 3v16l-26-3Z" fill={dark} stroke="#d8e5eb"/>
      <path d="m76 55 9 1v18l-9-1Z" fill="#c4d4dc"/>
      <path d="m80 74v12" stroke={cyan} strokeWidth="2"/>
    </> : null}
    {kind === "injectionMolding" ? <>
      <path d="m22 35 20-12 53 6-20 13Z" fill="#dce8ee" stroke="#718c9e"/>
      <path d="M22 35 75 42v39l-53-7Z" fill={steel} stroke="#a6bac6"/>
      <path d="m75 42 20-13v39L75 81Z" fill={dark}/>
      <path d="m37 45 28 4v23l-28-4Z" fill="#183247" stroke="#d4e2e9" strokeWidth="2"/>
      <path d="m70 53 33 4v9l-33-4Z" fill="#c4d4dc" stroke="#718c9d"/>
      <path d="m101 58 18 2v8l-18-2Z" fill={cyan}/>
      <path d="m42 81 51 6" stroke="#b7cad4" strokeWidth="3"/>
    </> : null}
    {kind === "press" ? <>
      <path d="m27 27 17-10 72 7-17 12Z" fill="#dce8ee" stroke="#7993a4"/>
      <path d="M27 27 99 36v43l-72-9Z" fill={steel} stroke="#96adbb"/>
      <path d="m99 36 17-12v43L99 79Z" fill={dark} stroke="#6f8b9e"/>
      <path d="m39 37 43 5v8l-43-5Z" fill="#3c5a70"/>
      <path d="m55 49 20 2v16l-20-2Z" fill="#b4c8d2" stroke="#58768a"/>
      <path d="m62 50 6 1v18l-6-1Z" fill="#263f53"/>
      <path d="m35 70 59 7-7 6-59-7Z" fill="#8ca5b4"/>
    </> : null}

    {kind === "coatingGun" ? <>
      <path d="m31 33 47 5-7 12-40-5Z" fill={steel} stroke="#dce8ef"/>
      <path d="m76 38 28-11 8 10-29 15Z" fill={dark} stroke="#9bb2c1"/>
      <path d="m42 46 18 2-5 20-15-3Z" fill="#526f84" stroke="#c5d5de"/>
      <path d="m56 66 18 3 8 16-22-4Z" fill={steel} stroke="#e0eaf0"/>
      <path d="m108 35 13-7m-10 15 15 2m-23 5 10 8" stroke={cyan} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="125" cy="28" r="2" fill="#9bdaef"/><circle cx="128" cy="40" r="1.6" fill="#9bdaef"/>
    </> : null}
    {kind === "furnace" ? <>
      <path d="m25 28 18-11 82 8-18 12Z" fill="#e2edf1" stroke="#7a95a6"/>
      <path d="M25 28 107 37v47l-82-9Z" fill={steel} stroke="#aec1ca"/>
      <path d="m107 37 18-12v47l-18 12Z" fill={dark} stroke="#7995a6"/>
      <path d="m38 40 50 6v27l-50-6Z" fill="#172d3f" stroke="#dce8ed" strokeWidth="2"/>
      <path d="m45 47 36 4v17l-36-4Z" fill="#e28a45" opacity=".86"/>
      <path d="M63 66c-9-8 3-10 1-18 13 10 12 15 4 19Z" fill="#ffd77e"/>
      <path d="m96 45 7 1v25l-7-1Z" fill="#273f52"/>
      <circle cx="100" cy="51" r="2" fill={cyan}/><circle cx="100" cy="60" r="2" fill="#efb765"/>
    </> : null}

    {kind === "coatingGun" ? <>
      <path d="m31 37 48 4-9 12-39-5Z" fill={steel} stroke="#e0ebf0"/>
      <path d="m76 42 27-10 7 9-28 13Z" fill={dark} stroke="#9bb2c0"/>
      <path d="m40 49 18 3-4 18-15-3Z" fill="#4c6b80" stroke="#b6c9d3"/>
      <path d="m55 68 16 3 7 15-21-4Z" fill={steel} stroke="#e1eaf0"/>
      <path d="m107 36 11-6m-9 12 13 2m-19 4 9 7" stroke={cyan} strokeWidth="2" strokeLinecap="round"/>
      <circle cx="122" cy="31" r="2" fill="#9bdaef"/><circle cx="126" cy="43" r="1.8" fill="#9bdaef"/>
    </> : null}

    {kind === "pressTool" ? <>
      <path d="m29 76 82 9-22 12-82-10Z" fill="#193449" stroke="#829cab"/>
      <path d="m39 37 63 8v12l-63-8Z" fill={steel} stroke="#d8e5eb"/>
      <path d="m39 37 12-8 63 7-12 9Z" fill="#e0eaf0" stroke="#7e98a8"/>
      <path d="m52 50 42 5v19l-42-5Z" fill={dark} stroke="#91aabb"/>
      <path d="m67 47 14 2v13l-14-2Z" fill="#dbe6ec" stroke="#708a9a"/>
      <path d="m71 61 7 1v13l-7-1Z" fill="#c9d9e1"/>
      <path d="m47 76 62 8" stroke={cyan} strokeWidth="2"/>
    </> : null}

    {kind === "cmm" ? <>
      <path d="m20 84 108 11-28 11L-8 94Z" fill="#183247" stroke="#829dab"/>
      <path d="M35 23h12v60H35zM101 26h12v60h-12z" fill={steel} stroke="#d1e1e8"/>
      <path d="m35 23 12-7 66 7-12 7Z" fill="#e5eef2" stroke="#809aaa"/>
      <path d="m47 16 66 7v6l-66-7Z" fill="#7894a7"/>
      <path d="M41 43h66" stroke="#506d82" strokeWidth="2.5"/>
      <path d="M74 29v39l-6 9h12l-6-9" fill="#b2c7d2" stroke="#58768b"/>
      <circle cx="74" cy="80" r="3" fill={cyan}/>
    </> : null}

    {kind === "inspection" || kind === "caliper" || kind === "microscope" || kind === "profilometer" || kind === "spectrometer" || kind === "hardness" || kind === "micrometer" || kind === "heightGauge" || kind === "gaugeBlock" ? <>
      {kind === "inspection" || kind === "caliper" ? <>
        <path d="M27 31h92v10H27zM37 31v55h9V49h28v-8H46V31Z" fill={steel} stroke="#dce8ee" strokeWidth="2"/>
        <path d="M119 31v41h-9V49H83v-8h27V31Z" fill={dark} stroke="#a0b8c6"/>
        <path d="M46 76h65" stroke={cyan} strokeWidth="2"/>
        <path d="m73 43v31m-6 0 6 6 6-6" fill="none" stroke="#dce9ef" strokeWidth="2"/>
      </> : null}
      {kind === "microscope" ? <>
        <path d="m42 24 20 10-7 10-20-11Z" fill={steel} stroke="#e1ebf0"/>
        <path d="m56 39 12 8-11 23-13-8Z" fill={dark} stroke="#aac0cb"/>
        <path d="m64 65 22 4 2 8-23-4Z" fill="#b9cbd5" stroke="#627f91"/>
        <path d="M49 70a30 30 0 0 0 55-11" fill="none" stroke={steel} strokeWidth="7"/>
        <path d="m25 93 100 10" stroke="#829bab" strokeWidth="4"/>
      </> : null}
      {kind === "profilometer" ? <>
        <path d="m20 79 108 12-27 12L-7 91Z" fill="#1b3448" stroke="#819cad"/>
        <path d="m44 27 26 3-2 36-26-3Z" fill={steel} stroke="#dce8ed"/>
        <path d="m55 64 10 1 9 13-27-4Z" fill={dark}/>
        <path d="M50 78v-13m14 14V66m-37 27 75 8" stroke={cyan} strokeWidth="2"/>
        <path d="m79 43 34 4v10l-34-4Z" fill="#29465b" stroke="#92aaba"/>
      </> : null}
      {kind === "spectrometer" ? <>
        <path d="m31 29 73 8v45l-73-8Z" fill={steel} stroke="#d9e6ec"/>
        <path d="m104 37 17-11v44l-17 12Z" fill={dark} stroke="#8199a9"/>
        <path d="m43 41 49 6v26l-49-6Z" fill="#162f43" stroke="#b9ccd6"/>
        <path d="m49 47 37 4v15l-37-4Z" fill={glass}/>
        <path d="m54 28 18-10 31 4-18 10Z" fill="#dfeaf0"/>
        <circle cx="92" cy="76" r="3" fill={cyan}/>
      </> : null}
      {kind === "hardness" ? <>
        <path d="m29 29 84 9v14l-84-9Z" fill={steel} stroke="#e0eaf0"/>
        <path d="m64 45 15 2v31l-15-2Z" fill={dark} stroke="#b7cad4"/>
        <path d="m59 77 25 2-12 14Z" fill="#d0dfe6" stroke="#718c9e"/>
        <path d="m19 91 112 12-27 10L-8 101Z" fill="#1b354a" stroke="#829baa"/>
      </> : null}
      {kind === "micrometer" ? <>
        <path d="M31 28a37 37 0 1 0 0 60h25V73H36a18 18 0 1 1 0-30h20V28Z" fill={steel} stroke="#e5eff3" strokeWidth="2"/>
        <path d="m56 41 53 6v14l-53-6Z" fill={dark} stroke="#b8cbd5"/>
        <path d="m106 38 13 2v27l-13-2Z" fill="#ccd9e0" stroke="#607c8e"/>
        <path d="m54 48 55 6" stroke={cyan} strokeWidth="2"/>
      </> : null}
      {kind === "heightGauge" ? <>
        <path d="M35 17h13v77H35z" fill={steel} stroke="#e0eaf0"/>
        <path d="m48 36 67 7v11l-67-7Z" fill={dark} stroke="#c1d2db"/>
        <path d="m91 44 10 1v29l-10-1Z" fill="#cbdbe3"/>
        <path d="m89 74 22 2-8 12-22-2Z" fill="#7895a8" stroke="#dce8ee"/>
      </> : null}
      {kind === "gaugeBlock" ? <>
        <path d="m23 56 49-24 57 10-50 26Z" fill="#e7eff3" stroke="#829bab"/>
        <path d="m23 56 56 12v24L23 80Z" fill={steel} stroke="#a5bac6"/>
        <path d="m79 68 50-26v24L79 92Z" fill={dark} stroke="#7c98a9"/>
        <path d="m37 56 33 8m-30 8 34 7m15-9 35-18m-35 28 35-18" stroke="#e9f2f6" strokeWidth="2"/>
      </> : null}
    </> : null}

    {kind === "robot" ? <>
      <path d="m29 84 81 10-25 12-81-10Z" fill="#1c3549" stroke="#829bab"/>
      <path d="m54 76 8-8 16 3 5 10-12 9-16-3Z" fill={steel} stroke="#dce8ee"/>
      <path d="m66 70 13-32 10-4 8 7-10 10-9 26Z" fill={steel} stroke="#d1e1e8" strokeWidth="2"/>
      <circle cx="88" cy="39" r="7" fill="#1c3548" stroke="#d0e0e8" strokeWidth="2"/>
      <path d="m90 34 22-19 9 8-16 25-11 1Z" fill={steel} stroke="#d4e2e9" strokeWidth="2"/>
      <circle cx="117" cy="20" r="5" fill="#526f82" stroke="#d9e6ec"/>
      <path d="m118 20 12-9 5 5-9 12-6 1Z" fill="#92aab9" stroke="#d1e1e8"/>
    </> : null}

    {kind === "drill" || kind === "spotDrill" || kind === "gunDrill" || kind === "reamer" || kind === "tap" || kind === "threadMill" || kind === "boring" || kind === "counterbore" || kind === "countersink" || kind === "endMill" || kind === "faceMill" || kind === "ballMill" || kind === "slotMill" || kind === "chamfer" || kind === "insert" || kind === "grooving" || kind === "parting" || kind === "knurl" || kind === "broach" || kind === "hob" || kind === "saw" || kind === "grindingWheel" || kind === "honing" || kind === "lapping" || kind === "pressTool" || kind === "fixtureJig" || kind === "assembly" || kind === "torque" ? <>
      {kind === "drill" || kind === "spotDrill" || kind === "gunDrill" ? <>
        <path d="m65 13 18 4 1 17-9 52-9 14-8-15 7-51Z" fill={steel} stroke="#d9e7ed" strokeWidth="1.7"/>
        <path d="m68 33 16 5-9 36-9-7Z" fill="#29485e"/>
        {kind === "drill" ? <path d="m66 43 17-7m-20 20 18-9m-21 23 18-10" stroke="#d5e3ea" strokeWidth="3" strokeLinecap="round"/> : null}
        {kind === "spotDrill" ? <path d="m58 82 9 10 17-2-10 15-9-13Z" fill="#8ca7b5" stroke="#e0eaf0"/> : null}
        {kind === "gunDrill" ? <path d="m74 17 4 6-3 65m-10-8 10 8 11-9" fill="none" stroke={cyan} strokeWidth="2"/> : null}
        <path d="m60 14 14-8 12 9-3 6-20-4Z" fill="#dce7ed" stroke="#718c9d"/>
      </> : null}
      {kind === "reamer" || kind === "tap" || kind === "threadMill" || kind === "endMill" || kind === "ballMill" || kind === "slotMill" || kind === "chamfer" ? <>
        <path d="m64 13 22 5-2 15-5 51-9 18-8-18 3-51Z" fill={steel} stroke="#e4edf2" strokeWidth="1.6"/>
        <path d="m66 34 18 4-8 39-9-8Z" fill="#36566c"/>
        {kind === "reamer" ? <path d="m66 40 17 10m-19 5 17 10m-14 4 14 8" stroke="#d9e6ec" strokeWidth="3" strokeLinecap="round"/> : null}
        {kind === "tap" ? <path d="m63 42 22 6-18 8 20 6-19 8 18 6" fill="none" stroke="#e4edf2" strokeWidth="2.5"/> : null}
        {kind === "threadMill" ? <path d="m67 39 17 8m-18 5 17 8m-17 5 16 8" stroke={cyan} strokeWidth="2"/> : null}
        {kind === "endMill" ? <path d="m64 39 19 8-13 9 16 7-13 9 14 8" fill="none" stroke="#d9e6ed" strokeWidth="2.5"/> : null}
        {kind === "ballMill" ? <><path d="M65 84a12 12 0 0 0 23 0" fill="#819cac" stroke="#e3edf2" strokeWidth="2"/><path d="m70 82 14 5" stroke={cyan} strokeWidth="2"/></> : null}
        {kind === "slotMill" ? <path d="m60 77 30 4-8 13-15-2Z" fill="#aabfc9" stroke="#e3edf1"/> : null}
        {kind === "chamfer" ? <path d="m59 78 31 5-15 21-15-20Z" fill="#d1dee5" stroke="#e6eef2"/> : null}
      </> : null}
      {kind === "boring" ? <>
        <path d="m32 22 21-12 11 6-7 12-4 45-8 25-10-4 10-25 3-39Z" fill={steel} stroke="#e1ebf0" strokeWidth="2"/>
        <path d="m56 23 36 5-5 14-32-5Z" fill={dark} stroke="#c4d4dc"/>
        <path d="m82 27 20 3 8-9 5 5-12 16-24-4Z" fill="#c4d3db" stroke="#6e899b"/>
        <path d="m86 38 23 3" stroke={cyan} strokeWidth="2"/>
      </> : null}
      {kind === "counterbore" || kind === "countersink" ? <>
        <path d={kind === "counterbore" ? "m61 18 27 4-3 23-6 40-10 17-9-18 4-41Z" : "m53 22 47 9-24 49-9 21-9-22Z"} fill={steel} stroke="#e1ebf0" strokeWidth="2"/>
        {kind === "counterbore" ? <path d="m57 45 35 5-4 17-35-5Z" fill="#45657b" stroke="#dbe7ed"/> : <path d="m59 58 29 6" stroke={cyan} strokeWidth="3"/>}
      </> : null}
      {kind === "faceMill" ? <>
        <ellipse cx="70" cy="56" rx="40" ry="23" fill={steel} stroke="#e3edf2" strokeWidth="2"/>
        <ellipse cx="70" cy="56" rx="16" ry="9" fill="#1a3043" stroke="#b6cbd5" strokeWidth="2"/>
        <path d="m34 54 13-13 7 4-12 15Zm24-22 8-3 5 14-9 2Zm28 4 9 3-7 14-9-4Zm20 21 10 2-5 13-10-3Zm-56 12 7 5-11 12-7-5Zm34 8 9-5 8 13-9 5Z" fill="#c7d6de" stroke="#607c8e"/>
        <path d="M70 32v14m-18 10h18m18 0H70" stroke={cyan} strokeWidth="2"/>
      </> : null}
      {kind === "insert" ? <>
        <path d="m35 65 35-43 44 11-36 48Z" fill={steel} stroke="#e2edf2" strokeWidth="2"/>
        <path d="m70 22 44 11-36 48-43-9Z" fill="#829bab" stroke="#e3edf2"/>
        <circle cx="78" cy="53" r="6" fill="#263f52" stroke="#d4e2e9" strokeWidth="2"/>
        <path d="m58 43 37 9m-48 12 38 9" stroke="#cfe0e7" strokeWidth="2"/>
      </> : null}
      {kind === "grooving" || kind === "parting" ? <>
        <path d="m29 41 75 9-6 14-72-9Z" fill={steel} stroke="#e1ebf0" strokeWidth="1.5"/>
        <path d="m27 55 72 9-23 15-71-9Z" fill={dark} stroke="#90a8b6"/>
        <path d="m92 47 20 2-11 18-19-2Z" fill="#d8e5eb" stroke="#688497"/>
        {kind === "parting" ? <path d="m99 66 13 2-8 20-13-3Z" fill="#e2edf1" stroke="#597589"/> : <path d="m91 44 20 3-4 10-20-3Z" fill={cyan}/>}
      </> : null}
      {kind === "knurl" ? <>
        <path d="m30 39 34-17 48 8-34 19Z" fill="#d9e5eb" stroke="#718b9c"/>
        <path d="m30 39 48 10v32L30 70Z" fill={dark} stroke="#829cac"/>
        <path d="m78 49 34-19v32L78 81Z" fill={steel} stroke="#d7e4ea"/>
        <path d="m38 48 33 8m-30 6 33 8m-28-24 21 24m-9-27 22 24m18-13 22-12m-22 22 22-12" stroke="#d6e4ea" strokeWidth="2"/>
      </> : null}
      {kind === "broach" ? <>
        <path d="m65 11 22 5-4 20-7 57-10 10-8-12 10-59Z" fill={steel} stroke="#e3edf2" strokeWidth="2"/>
        <path d="m61 37 24 5-2 7-24-5Zm-2 13 24 5-2 7-24-5Zm-2 13 24 5-2 7-24-5Zm-1 13 23 5-2 7-23-5Z" fill="#36566d" stroke="#9eb5c2"/>
      </> : null}
      {kind === "hob" ? <>
        <path d="m24 47 68-26 27 8-69 27Z" fill="#dfe9ee" stroke="#758fa0"/>
        <path d="m24 47 26 10v30L24 77Z" fill={dark} stroke="#829bab"/>
        <path d="m50 57 69-28v30L50 87Z" fill={steel} stroke="#d7e4ea"/>
        <path d="m33 48 12 4-5 9-12-4m27 8 12 4-5 9-12-4m27-18 12 4-5 9-12-4m27-18 12 4-5 9-12-4" fill="#263f52" stroke="#e1ebef" strokeWidth="1.5"/>
        <path d="m28 77 87-35" stroke={cyan} strokeWidth="2"/>
      </> : null}
      {kind === "saw" || kind === "grindingWheel" ? <>
        <ellipse cx="70" cy="56" rx={kind === "saw" ? 42 : 35} ry={kind === "saw" ? 28 : 35} fill={steel} stroke="#e1ebf0" strokeWidth="2"/>
        <ellipse cx="70" cy="56" rx="9" ry="7" fill="#172d40" stroke="#c5d6df" strokeWidth="2"/>
        {kind === "saw" ? <path d="m70 27 6 8 9-6 4 10 10-2 1 10 10 2-4 10 8 7-8 7 2 10-10 1-4 10-9-6-8 7-6-9-10 2-1-10-10-4 6-9-7-8 10-5-2-10 10-1Z" fill="#c9d9e1" stroke="#516f82" strokeWidth="1.2"/> : <path d="M70 21v24m0 22v24M35 56h25m20 0h25M46 32l17 17m14 14 17 17m0-48L77 49M63 63 46 80" stroke="#a8c0cc" strokeWidth="5"/>}
      </> : null}
      {kind === "honing" || kind === "lapping" ? <>
        {kind === "honing" ? <><path d="m53 15 38 8-2 12-31-6-10 50-12 17-7-17 15-56Z" fill={steel} stroke="#e0eaf0" strokeWidth="2"/><path d="m48 52 32 6-4 20-32-6Z" fill="#708b9e" stroke="#d5e2e9"/><path d="m47 59 29 6m-31 5 27 6" stroke="#dbe8ed" strokeWidth="2"/></> :
        <><path d="m22 63 49-26 57 10-50 27Z" fill="#e3edf1" stroke="#708b9d"/><path d="m22 63 56 11v22L22 84Z" fill={steel} stroke="#a5bbc7"/><path d="m78 74 50-27v22L78 96Z" fill={dark} stroke="#7996a8"/><path d="m38 65 40 9m-31 4 34 8" stroke="#526f83" strokeWidth="2"/></>}
      </> : null}
      {kind === "pressTool" ? <path d="m32 25 80 10v17l-80-10Zm15 17 50 6v24l-50-6Zm20 23 10 1v20l-10-1Z" fill={steel} stroke="#dbe7ed" strokeWidth="2"/> : null}
      {kind === "fixtureJig" ? <>
        <path d="m22 73 79 9 20-12-79-10Z" fill="#243f53" stroke="#91a9b8"/>
        <path d="m22 73 79 9v10l-79-9Z" fill={dark} stroke="#819aaa"/>
        <path d="m42 60 13-8 12 2-13 8Z" fill="#d9e6ec" stroke="#718b9d"/>
        <path d="M42 60v17l12 2V62Z" fill={steel} stroke="#a6bbc8"/>
        <path d="m75 65 11-7 15 2-11 8Z" fill="#d8e5eb" stroke="#6f8a9a"/>
        <path d="m75 65v15l15 2V68Z" fill={steel} stroke="#a6bbc8"/>
        <path d="m50 34 5-8 7 2-4 9m28 5 5-8 7 2-4 9" fill="none" stroke="#dbe7ed" strokeWidth="4" strokeLinecap="round"/>
        <path d="m55 39 34 4" stroke={cyan} strokeWidth="2"/>
      </> : null}
      {kind === "assembly" || kind === "torque" ? <><path d="m39 26 22-15 19 21-16 15Z" fill={steel} stroke="#e2edf1"/><path d="m64 42 22 21-13 13-21-24Z" fill={dark} stroke="#c0d1da"/><path d="m79 60 29 26-10 10-29-27Z" fill="#9bb2bf" stroke="#e5edf2"/></> : null}
    </> : null}

    {kind === "anodizing" || kind === "plating" || kind === "quench" || kind === "ultrasonic" ? <>
      <path d="m29 32 78 9v47l-78-9Z" fill={steel} stroke="#dce8ed"/>
      <path d="m107 41 17-11v47l-17 11Z" fill={dark} stroke="#7895a6"/>
      <path d="m39 45 57 7v28l-57-7Z" fill="#183449" stroke="#d4e3e9" strokeWidth="2"/>
      {kind === "anodizing" ? <path d="m43 57 16-9v24l-16 9Zm29-8 15-9v24l-15 9Z" fill="#56c7d4" opacity=".8"/> : null}
      {kind === "plating" ? <path d="M44 60h47m-47 7h47m-47 7h47" stroke="#e0b978" strokeWidth="3"/> : null}
      {kind === "quench" ? <path d="M43 55c7-10 12 10 19 0s12 10 19 0 10 9 17 0" fill="none" stroke="#6ce1e5" strokeWidth="3"/> : null}
      {kind === "ultrasonic" ? <path d="M44 55c7-8 12 8 19 0s12 8 19 0 10 8 16 0m-54 12c7-8 12 8 19 0s12 8 19 0 10 8 16 0" fill="none" stroke="#71dce5" strokeWidth="2"/> : null}
    </> : null}

    {kind === "paintBooth" || kind === "shotBlast" || kind === "additive" || kind === "foundry" || kind === "forging" || kind === "stamping" ? <>
      {kind === "paintBooth" ? <><path d="m28 22 92 10v65l-92-10Z" fill={steel} stroke="#dce7ed"/><path d="m42 39 65 7v39l-65-7Z" fill="#173449" stroke="#a8c0cc" strokeWidth="2"/><path d="m49 46 50 5v25l-50-5Z" fill={glass}/><path d="m65 29 20 2v11l-20-2Z" fill="#b8cbd5"/></> : null}
      {kind === "shotBlast" ? <><path d="m30 27 87 10v57l-87-10Z" fill={steel} stroke="#e0ebf0"/><path d="m44 43 59 7v28l-59-7Z" fill="#183247" stroke="#c3d4dd" strokeWidth="2"/><path d="m57 16 15 2-3 29-13-2Z" fill={dark} stroke="#dbe7ed"/><path d="m63 48-10 22m25-19-9 22m24-20-8 21" stroke="#f0c477" strokeWidth="2.5" strokeDasharray="2 3"/></> : null}
      {kind === "additive" ? <><path d="m28 26 93 11v57L28 83Z" fill={steel} stroke="#dce8ee"/><path d="m42 39 67 8v31l-67-8Z" fill="#173348" stroke="#c1d2dc" strokeWidth="2"/><path d="M57 48v23m42-18v23M57 55h42" stroke="#5ed4df" strokeWidth="2"/><path d="m63 64 17-7 18 10-18 8Z" fill="#b9cbd4" stroke="#edf4f7"/></> : null}
      {kind === "foundry" ? <><path d="m24 34 48-22 60 13-50 27Z" fill="#e1ebef" stroke="#809aab"/><path d="m24 34 58 18v43L24 76Z" fill={steel} stroke="#a9bec9"/><path d="m82 52 50-27v42L82 95Z" fill={dark} stroke="#859faf"/><path d="m50 38 25 8-10 21-23-8Z" fill="#f0a148" stroke="#ffda8d"/><path d="m64 66 10-18 9 23-8 18Z" fill="#ffc66d"/></> : null}
      {kind === "forging" || kind === "stamping" ? <><path d="m27 27 89 10v12l-89-10Z" fill="#e0eaf0" stroke="#8099a8"/><path d="m39 39 18 2v35l-18-2Zm56 6 18 2v35l-18-2Z" fill={dark} stroke="#d4e1e7"/><path d="m26 76 91 10-23 13-91-11Z" fill={steel} stroke="#d8e5eb"/><path d="m62 67 24 3-6 11-24-3Z" fill="#b6c9d3" stroke="#eff5f8"/></> : null}
    </> : null}

    {kind === "forklift" ? <>
      <path d="m26 71 73 9-24 15-73-10Z" fill="#1c3447" stroke="#7a96a7"/>
      <path d="m34 30 29 3v35l-29-4Z" fill={steel} stroke="#d8e6ec"/>
      <path d="m34 30 8-7 29 3-8 7Z" fill="#e5eef2"/><path d="m63 33 8-7v34l-8 8Z" fill={dark}/>
      <path d="m42 38 15 2v18l-15-2Z" fill={glass} stroke="#7bd5de"/>
      <path d="m72 67 14 2 8-18 8 1-7 22 12 2v5l-35-4Z" fill="#9fb5c1" stroke="#e0eaf0"/>
      <path d="M93 17v59m8-59v59M91 56h35m-35 12h35" stroke="#dce7ed" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="42" cy="76" r="8" fill="#162b3c" stroke="#d2dfe6" strokeWidth="2"/><circle cx="79" cy="84" r="7" fill="#162b3c" stroke="#d2dfe6" strokeWidth="2"/>
    </> : null}

    {kind === "conveyor" ? <>
      <path d="m21 65 105 12-27 18-105-13Z" fill="#1a3347" stroke="#91a9b7"/>
      <path d="m21 55 105 10-27 18-105-11Z" fill={steel} stroke="#e2ecf0"/>
      <path d="m21 55 105 10" stroke="#f2f7f9" strokeWidth="2"/>
      <path d="m35 57-9 16m33-13-9 17m34-13-9 18m34-15-9 17" stroke="#47657a" strokeWidth="3"/>
      <circle cx="23" cy="72" r="5" fill="#a7bdc8" stroke="#4d6b7f"/><circle cx="99" cy="88" r="5" fill="#a7bdc8" stroke="#4d6b7f"/>
      <path d="m51 40 26-7 23 9-26 9Z" fill="#b7cbd6" stroke="#7894a5"/>
    </> : null}

    {kind === "freight" || kind === "package" ? <>
      <path d="m26 35 43-21 55 13-46 24Z" fill="#e3edf1" stroke="#809aaa"/>
      <path d="m26 35 52 16v43L26 78Z" fill={steel} stroke="#d5e2e8"/>
      <path d="m78 51 46-24v43L78 94Z" fill={dark} stroke="#8ea8b7"/>
      <path d="m78 51 1 43m-29-54 29 11 46-24" stroke="#e4edf2" strokeWidth="2"/>
      <path d="m45 28 25 7 20-10" fill="none" stroke={cyan} strokeWidth="2"/>
    </> : null}

    {kind === "hydraulicPump" || kind === "coolantPump" || kind === "compressor" || kind === "pump" || kind === "motor" ? <>
      <path d="m25 43 73-22 31 10-75 24Z" fill="#e1ebf0" stroke="#7d98a9"/>
      <path d="m25 43 29 12v38L25 81Z" fill={dark} stroke="#819bac"/>
      <path d="m54 55 75-24v40L54 95Z" fill={steel} stroke="#bacbd4"/>
      {kind === "coolantPump" ? <>
        <path d="m26 72 39 8 25-14-39-8Z" fill="#203a4d" stroke="#88a2b2"/>
        <path d="m26 72 39 8v13l-39-8Z" fill={dark} stroke="#839dad"/>
        <path d="m65 80 25-14v13L65 93Z" fill="#526f84" stroke="#b6c8d2"/>
        <path d="m46 47 22-12 27 6-22 13Z" fill="#e1ebf0" stroke="#7d98a9"/>
        <path d="m46 47 27 7v25l-27-7Z" fill={steel} stroke="#9eb6c2"/>
        <path d="m73 54 22-13v25L73 79Z" fill={dark} stroke="#829eae"/>
        <circle cx="82" cy="60" r="9" fill="#1b3549" stroke="#dce8ef" strokeWidth="2"/><circle cx="82" cy="60" r="4" fill={cyan}/>
        <path d="m94 46 25-12m-22 21 26-12m-45 28-8 13" fill="none" stroke="#65d5e0" strokeWidth="3" strokeLinecap="round"/>
        <path d="m108 28 8-4 7 3" fill="none" stroke="#dce8ef" strokeWidth="3"/>
      </> : null}
      {kind === "compressor" ? <>
        <ellipse cx="92" cy="56" rx="21" ry="14" fill="#274459" stroke="#d8e5eb" strokeWidth="2"/>
        <path d="m74 56h36m-18-15v30" stroke="#9fb7c3" strokeWidth="2"/>
        <circle cx="115" cy="40" r="7" fill="#233d51" stroke="#d6e4ea" strokeWidth="2"/>
        <path d="m115 40 3-4" stroke={cyan} strokeWidth="2"/>
      </> : null}
      {kind === "hydraulicPump" ? <>
        <circle cx="94" cy="62" r="18" fill="#223e53" stroke="#d9e6ec" strokeWidth="2"/>
        <circle cx="94" cy="62" r="9" fill="#a9bdc8" stroke="#eff5f8"/>
        <path d="m94 44v-10h20m-2 28h12" stroke="#dbe7ed" strokeWidth="3"/>
        <path d="m42 44 15 6" stroke={cyan} strokeWidth="2"/>
      </> : null}
      {kind === "pump" ? <>
        <path d="m74 42 25 4 12 20-22 13-18-14Z" fill="#38566c" stroke="#dfeaf0" strokeWidth="2"/>
        <circle cx="88" cy="57" r="11" fill="#9bb3c0" stroke="#e7eff3" strokeWidth="2"/>
        <path d="m97 54 26 4v11l-26-4Z" fill="#263f53" stroke="#dce8ed"/>
      </> : null}
      {kind === "motor" ? <>
        <path d="m65 42 50 5v27l-50-5Z" fill="#334f64" stroke="#d6e4ea" strokeWidth="2"/>
        <path d="m65 42 10-7 50 5-10 7Z" fill="#e2ecf1" stroke="#6e8a9b"/>
        <path d="m115 47 10-7v27l-10 7Z" fill={dark}/>
        <ellipse cx="84" cy="56" rx="11" ry="8" fill="#203b50" stroke="#d4e1e8" strokeWidth="2"/>
        <path d="m39 54 26 3" stroke={cyan} strokeWidth="2"/>
      </> : null}
    </> : null}
    {kind === "bearing" || kind === "gear" ? <>
      {kind === "bearing" ? <><ellipse cx="70" cy="56" rx="42" ry="31" fill={dark} stroke="#dce8ee" strokeWidth="2"/><ellipse cx="70" cy="50" rx="42" ry="31" fill={steel} stroke="#f0f5f8" strokeWidth="2"/><ellipse cx="70" cy="50" rx="28" ry="20" fill="#617f93" stroke="#e1ebf0" strokeWidth="2"/><ellipse cx="70" cy="50" rx="14" ry="10" fill="#152b3d" stroke="#cfdee6" strokeWidth="2"/><circle cx="70" cy="50" r="3" fill={cyan}/></> :
      <><path d="m70 12 10 10 14-2 4 14 13 6-6 13 6 13-13 6-4 14-14-2-10 10-10-10-14 2-4-14-13-6 6-13-6-13 13-6 4-14 14 2Z" fill={steel} stroke="#e2edf2" strokeWidth="2"/><circle cx="70" cy="54" r="20" fill="#284359" stroke="#d3e1e8" strokeWidth="3"/><circle cx="70" cy="54" r="7" fill="#132a3d" stroke={cyan} strokeWidth="2"/></>}
    </> : null}

    {kind === "shaft" || kind === "fastener" || kind === "valve" || kind === "stock" || kind === "component" ? <>
      {kind === "shaft" ? <><path d="m20 48 18-10 93 11-18 11Z" fill="#e0eaf0" stroke="#728c9d"/><path d="m20 48 93 12v18L20 66Z" fill={steel} stroke="#b4c8d2"/><path d="m113 60 18-11v18l-18 11Z" fill={dark}/><path d="m43 44 8-7 10 1v41l-10-1V49Z" fill="#526f84" stroke="#dde8ed"/><path d="m76 45 7-5 9 1v40l-9-1V50Z" fill="#839baa"/></> : null}
      {kind === "fastener" ? <><path d="m57 20 35 4-4 17-35-4Z" fill={steel} stroke="#e4edf2"/><path d="m53 37 38 5-3 44-36-5Z" fill={dark} stroke="#bcced7"/><path d="m54 49 34 5m-35 7 33 5m-32 7 32 5" stroke="#d6e3e9" strokeWidth="3"/><path d="m59 12 31 4 9 9-8 9-38-4-8-9Z" fill="#dbe7ed" stroke="#627f92" strokeWidth="2"/></> : null}
      {kind === "valve" ? <><path d="m28 49 45-23 45 12-46 25Z" fill="#d9e6ec" stroke="#718b9e"/><path d="m28 49 44 14v27L28 76Z" fill={steel} stroke="#a8bdc8"/><path d="m72 63 46-25v27L72 90Z" fill={dark} stroke="#829dad"/><path d="M72 28V14m-20 1h40" stroke="#dce8ed" strokeWidth="4" strokeLinecap="round"/><path d="m72 15-14-8m14 8 14-8" stroke={cyan} strokeWidth="3"/><path d="m19 62 20 6m82-37 14 4" stroke="#c7d7df" strokeWidth="4"/></> : null}
      {kind === "stock" ? <><path d="m19 43 84-25 29 8-85 27Z" fill="#dfeaf0" stroke="#809aaa"/><path d="m19 43 28 11v42L19 85Z" fill={dark} stroke="#8ba6b6"/><path d="m47 54 85-28v42L47 96Z" fill={steel} stroke="#c0d1da"/><path d="m30 39 82-25m-58 42 81-26m-81 42 81-26" stroke="#d9e6ec" strokeWidth="3"/></> : null}
      {kind === "component" ? <><path d="m31 36 42-22 49 12-43 24Z" fill="#e2ecf1" stroke="#7b97a7"/><path d="m31 36 48 14v46L31 80Z" fill={steel} stroke="#9fb6c2"/><path d="m79 50 43-24v44L79 96Z" fill={dark} stroke="#7f9aaa"/><path d="m49 42 28 8v22l-28-8Z" fill="#1b3449" stroke="#d4e1e8" strokeWidth="2"/><path d="m54 47 17 5v12l-17-5Z" fill={glass}/></> : null}
    </> : null}

    {kind === "generic" ? <><path d="m34 39 39-24 41 10-41 25Z" fill={steel} stroke="#e1ebf0"/><path d="m34 39 39 12v37L34 76Z" fill={dark} stroke="#95adbb"/><path d="m73 51 41-26v38L73 88Z" fill={steel} stroke="#8ea8b7"/></> : null}
    <circle cx="124" cy="14" r="2.4" fill={cyan} opacity=".9"/>
    {machine ? <path d="m15 86 54 10 63-24" fill="none" stroke={cyan} strokeWidth="1.2" opacity=".5"/> : null}
  </svg>;
}

export function ProcessDirectoryArtwork({
  label, category = "", className = "", imageUrl = "", artwork
}: {
  label: string; category?: string; className?: string;
  imageUrl?: string; artwork?: ProcessArtworkRecord;
}) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const description = (label + (category ? " · " + category : "")).trim();
  const { data } = useManufacturingData();
  const [imageFailed,setImageFailed]=useState(false);
  const [assignments,setAssignments]=useState(readIconAssignmentStore);
  useEffect(()=>setImageFailed(false),[imageUrl]);
  useEffect(()=>{
    const refresh=()=>setAssignments(readIconAssignmentStore());
    window.addEventListener("storage",refresh);
    window.addEventListener("aximach-icon-assignments-updated",refresh);
    return ()=>{window.removeEventListener("storage",refresh);window.removeEventListener("aximach-icon-assignments-updated",refresh);};
  },[]);
  const credit=artwork
    ? [artwork.artist,artwork.license,"Wikimedia Commons"].filter(Boolean).join(" · ")
    : "";

  // Resolve a Studio assignment by subcategory, stable Process Directory ID, exact name,
  // then process family. All views therefore display the same saved identity.
  const parts=label.split(/[·|•\n]+/).map(part=>part.trim()).filter(Boolean);
  const processLabel=parts[0]||label;
  const subcategoryLabel=parts.length>1?parts.slice(1).join(" · "):"";
  const definition=activeRows(data.processDefinitions).find(row=>
    artworkNormalise(row.processType)===artworkNormalise(processLabel)&&
    (!category||artworkNormalise(row.category)===artworkNormalise(category))
  );
  const recordLibraryIcon=definition?.iconLibraryId?findProcessIconLibraryItemById(definition.iconLibraryId):undefined;
  if(definition?.customIconDataUrl) {
    return <span className={"pd-artwork "+className} role="img" aria-label={description} title={description}>
      <img className="pd-artwork-image ax-icon-custom-asset" src={definition.customIconDataUrl} alt=""/>
    </span>;
  }
  if(definition?.iconLibraryId?.startsWith("zip:")){
    return <span className={"pd-artwork "+className+" pd-library-artwork"} role="img" aria-label={description} title={description}>
      <ProcessZipLibraryIcon assetId={definition.iconLibraryId} title={description}/>
    </span>;
  }
  if(recordLibraryIcon) {
    return <span className={"pd-artwork "+className+" pd-library-artwork"} role="img" aria-label={description} title={description}>
      <ProcessLibraryIcon item={recordLibraryIcon} title={description}/>
    </span>;
  }
  const subcategoryIndex=subcategoryLabel
    ? definition?.subcategories.findIndex(item=>artworkNormalise(item)===artworkNormalise(subcategoryLabel))??-1
    : -1;
  const subcategoryId=subcategoryIndex>=0
    ? definition?.subcategoryIds?.[subcategoryIndex]||definition?.id+"-subprocess-"+String(subcategoryIndex+1).padStart(3,"0")
    : undefined;
  const exactAssignment=assignments["process:"+artworkNormalise(description)];
  const processAssignment=(subcategoryId?assignments["subcategory:"+subcategoryId]:undefined)
    ||(definition?assignments["process:"+definition.id]:undefined)
    ||exactAssignment
    ||assignments["process:"+artworkNormalise(processLabel)]
    ||assignments[processFamilyForArtwork(processLabel)];
  const assignedId=processAssignment?.iconName?.startsWith("aximach-process:")
    ? processAssignment.iconName.slice("aximach-process:".length)
    : undefined;
  const assignedAtlas=assignedId?findUserProcessIconById(assignedId):undefined;
  const assignedGlyph=processAssignment?.iconName?.startsWith("mechanical:")
    ? MECHANICAL_ICON_INVENTORY.find(item=>item.glyph===processAssignment.iconName?.slice("mechanical:".length))?.glyph
    : undefined;
  const catalogueEntry=assignedAtlas||findManufacturingProcessIcon(subcategoryLabel||processLabel,category);
  if(processAssignment?.customAsset) {
    return <span className={"pd-artwork "+className} role="img" aria-label={description} title={description}>
      <img className="pd-artwork-image ax-icon-custom-asset" src={processAssignment.customAsset} alt="" />
    </span>;
  }
  if(assignedGlyph) {
    return <span className={"pd-artwork "+className} role="img" aria-label={description} title={description}>
      <MechanicalIconGlyph glyph={assignedGlyph} label={description}/>
    </span>;
  }
  // A deliberate Icon Studio assignment always wins over automatic matching.
  if(assignedAtlas) {
    return <span className={"pd-artwork "+className} role="img" aria-label={description} title={description}>
      <ProcessAtlasIcon entry={assignedAtlas} className="pd-user-process-icon" title={description}/>
    </span>;
  }
  // Exact matches from the existing AXIMACH process icon catalogue precede generic category art.
  const suggestedLibraryIcon=suggestProcessIconLibraryItem(subcategoryLabel||processLabel,category);
  if(suggestedLibraryIcon) {
    return <span className={"pd-artwork "+className+" pd-library-artwork"} role="img" aria-label={description} title={description}>
      <ProcessLibraryIcon item={suggestedLibraryIcon} title={description}/>
    </span>;
  }
  // Use the supplied HD manufacturing artwork for automatic category selection.
  // This runs before the legacy symbol catalogue so the old small glyph cannot mask it.
  const hdCategoryIndex=resolveProcessCategoryIconIndex(subcategoryLabel||processLabel,category);
  if(hdCategoryIndex!==undefined) {
    return <span className={"pd-artwork "+className+" pd-hd-artwork"} role="img" aria-label={description} title={description}>
      <ProcessCategoryAtlasIcon index={hdCategoryIndex} label={description} className="pd-hd-process-category-icon"/>
    </span>;
  }
  if(catalogueEntry) {
    return <span className={"pd-artwork "+className} role="img" aria-label={description} title={description}>
      <ProcessAtlasIcon entry={catalogueEntry} className="pd-user-process-icon" title={description}/>
    </span>;
  }
  return <span className={"pd-artwork " + className} role="img" aria-label={description} title={credit||description}>
    {imageUrl&&!imageFailed
      ? artwork&&artwork.sourcePageUrl
        ? <a className="pd-artwork-image-link" href={artwork.sourcePageUrl} target="_blank" rel="noopener noreferrer" aria-label={"Open artwork source and licence details: "+credit}>
            <img className="pd-artwork-image" src={imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>setImageFailed(true)}/>
            <small className="pd-artwork-credit">{artwork.license}</small>
          </a>
        : <img className="pd-artwork-image" src={imageUrl} alt="" loading="lazy" onError={()=>setImageFailed(true)}/>
      : <ArtworkSvg label={label} category={category} id={"pd" + reactId}/>}
  </span>;
}

export function processDirectoryArtworkSvgForName(label: string, category = "") {
  const slug = (label + category).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 34) || "process";
  return renderToStaticMarkup(<ArtworkSvg label={label} category={category} id={"pd-" + slug}/>);
}
