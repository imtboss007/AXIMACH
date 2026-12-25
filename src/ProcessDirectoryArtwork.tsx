import { useId } from "react";
import { renderToStaticMarkup } from "react-dom/server";

type ArtKind =
  | "vmc" | "lathe" | "grinder" | "edm" | "laser" | "weld" | "press"
  | "cmm" | "finish" | "robot" | "drill" | "tap" | "reamer" | "boring"
  | "mill" | "insert" | "gauge" | "component" | "generic";

function classify(label: string, category = ""): ArtKind {
  const value = (label + " " + category).toLowerCase().replace(/[_-]+/g, " ");
  const identity = label.toLowerCase().replace(/[_-]+/g, " ").trim();
  if (/^(turning insert|threading insert|grooving tool|parting tool)$/.test(identity)) return "insert";
  // Explicit equipment identities take precedence over the operation/tool terms that may follow them.
  if (/\bvmc\b|vertical machining|five axis|5 axis|\bhmc\b|horizontal machining|cnc machining|machining centre|machining center|cnc machine|milling machine/.test(value)) return "vmc";
  if (/cnc turning|lathe|turning centre|turning center|swiss type/.test(value)) return "lathe";
  if (/surface grinder|cylindrical grinder|gear grinder|grinding machine|^grinding$|grinding process/.test(value)) return "grinder";
  if (/twist drill|spot drill|gun drill|drill|drilling|centre drill/.test(value)) return "drill";
  if (/reamer|reaming/.test(value)) return "reamer";
  if (/tap|thread mill|threading|thread cut/.test(value)) return "tap";
  if (/boring bar|boring|counterbore|countersink/.test(value)) return "boring";
  if (/face mill|face milling|end mill|end milling|ball nose|ball mill|ball milling|slot mill|slot milling|pocket milling|profile milling|gear hob|broach|saw|slitting|grinding wheel|honing|lapping/.test(value)) return "mill";
  if (/turning insert|threading insert|grooving tool|parting tool|insert/.test(value)) return "insert";
  if (/^cmm|cmm .*machine|coordinate measuring machine/.test(value)) return "cmm";
  if (/caliper|micrometer|height gauge|gauge block|profilometer|spectrometer|hardness tester|microscope|inspection|metrology|measurement/.test(value)) return "gauge";
  if (/\bvmc\b|vertical machining|five axis|5 axis|hmc|horizontal machining|cnc machining|machining centre|machining center|cnc machine|milling machine/.test(value)) return "vmc";
  if (/lathe|turning centre|turning center|swiss type/.test(value)) return "lathe";
  if (/grinding machine|surface grinder|cylindrical grinder|gear grinder|grinding process/.test(value)) return "grinder";
  if (/edm|spark erosion|wire cut/.test(value)) return "edm";
  if (/laser/.test(value)) return "laser";
  if (/weld|braz|solder/.test(value)) return "weld";
  if (/press brake|hydraulic press|stamping|forging|sheet metal|fabrication|punch|shear/.test(value)) return "press";
  if (/cmm machine|coordinate measuring/.test(value)) return "cmm";
  if (/anod|plating|powder coat|coating|paint booth|quench|heat treat|shot blast|cleaning|finishing/.test(value)) return "finish";
  if (/robot|automation/.test(value)) return "robot";
  if (/bearing|gear|shaft|fastener|valve|pump|motor|component|part block/.test(value)) return "component";
  return "generic";
}

function ArtworkSvg({ label, category, id }: { label: string; category?: string; id: string }) {
  const kind = classify(label, category);
  const machine = ["vmc", "lathe", "grinder", "edm", "laser", "weld", "press", "cmm", "finish", "robot", "generic"].includes(kind);
  const gradient = id + "-metal";
  const dark = id + "-shadow";
  const cyan = id + "-cyan";
  const glass = id + "-glass";

  return <svg xmlns="http://www.w3.org/2000/svg" className="pd-art-svg" viewBox="0 0 132 104" width="132" height="104" role="presentation" aria-hidden="true">
    <defs>
      <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f0f7fb"/><stop offset=".24" stopColor="#9fb8c9"/><stop offset=".57" stopColor="#526e83"/><stop offset="1" stopColor="#243d52"/>
      </linearGradient>
      <linearGradient id={dark} x1="0" y1="0" x2=".9" y2="1">
        <stop offset="0" stopColor="#527187"/><stop offset="1" stopColor="#172a3a"/>
      </linearGradient>
      <linearGradient id={cyan} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#9cf5f1"/><stop offset=".45" stopColor="#36c5d1"/><stop offset="1" stopColor="#167aa5"/>
      </linearGradient>
      <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b9f5fb" stopOpacity=".88"/><stop offset="1" stopColor="#207eaa" stopOpacity=".38"/>
      </linearGradient>
      <filter id={id + "-blur"} x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>
    <ellipse cx="66" cy="88" rx="47" ry="8" fill="#061522" opacity=".52" filter={`url(#${id}-blur)`}/>
    <path d="M17 80 52 62 116 73 80 94Z" fill="#152d40" stroke="#63859b" strokeWidth="1.3"/>
    <path d="m17 80 63 11v4L17 84Z" fill="#263f51"/>
    <path d="m80 91 36-18v4L80 95Z" fill="#0d2131"/>
    {machine ? <>
      {kind === "vmc" || kind === "generic" ? <>
        <path d="m31 26 17-10 52 6-17 11Z" fill="#d6e4ec" stroke="#668397" strokeWidth="1.4"/>
        <path d="M31 26 83 33v43l-52-7Z" fill={`url(#${gradient})`} stroke="#91adbd" strokeWidth="1.4"/>
        <path d="m83 33 17-11v43L83 76Z" fill={`url(#${dark})`} stroke="#7897aa" strokeWidth="1.2"/>
        <path d="m40 31 35 5v27l-35-5Z" fill="#172c3e" stroke="#d1e2e9" strokeWidth="2"/>
        <path d="m44 35 27 4v19l-27-4Z" fill={`url(#${glass})`} stroke="#68c8d6" strokeWidth="1"/>
        <path d="m60 19 8 1v12l-8-1Z" fill="#405e73" stroke="#d8e8ef" strokeWidth="1"/>
        <path d="m63 32 4 1v13l-4 4Z" fill="#dbe8ef" stroke="#536f82" strokeWidth="1"/>
        <path d="m58 51 14 2-2 6-14-2Z" fill="#7b94a7"/>
        <path d="m45 67 29 4-4 5-29-4Z" fill="#91aab8" stroke="#d5e3e9"/>
        <path d="m94 38 4-3v24l-4 3Z" fill="#1b3447"/>
        <circle cx="89" cy="69" r="2" fill={`url(#${cyan})`}/>
      </> : null}
      {kind === "lathe" ? <>
        <path d="m22 34 17-9 74 7-17 10Z" fill="#d4e2eb" stroke="#6e8799"/>
        <path d="M22 34 96 42v31l-74-8Z" fill={`url(#${gradient})`} stroke="#a6bbc8"/>
        <path d="m96 42 17-10v30L96 73Z" fill={`url(#${dark})`} stroke="#8ba6b7"/>
        <path d="m29 39 13-6 13 2-13 7Z" fill="#233d52"/>
        <path d="m42 42 7-1 1 16-7 1Z" fill="#e1edf2" stroke="#6b899c"/>
        <circle cx="58" cy="52" r="12" fill="#273f51" stroke="#dce9f0" strokeWidth="2"/>
        <circle cx="58" cy="52" r="7" fill="#839cab" stroke="#c5d6df"/>
        <circle cx="58" cy="52" r="2.8" fill="#1a3041"/>
        <path d="m69 50 27 3v6l-27-3Z" fill="#c1d1da" stroke="#587487"/>
        <path d="m77 46 7 1-1 12-7-1Z" fill="#293f51"/>
        <path d="m87 63 8 1-2 7-8-1Z" fill="#152b3d"/>
      </> : null}
      {kind === "grinder" ? <>
        <path d="m23 69 80 9v8l-80-10Z" fill={`url(#${gradient})`} stroke="#9eb5c3"/>
        <path d="m37 37 16-8 37 4-16 9Z" fill="#d8e5eb" stroke="#7894a6"/>
        <path d="M37 37 74 42v30l-37-5Z" fill={`url(#${dark})`} stroke="#8ca7b6"/>
        <path d="m74 42 16-9v29l-16 10Z" fill="#294356" stroke="#7691a3"/>
        <circle cx="83" cy="49" r="10" fill="#cbdbe2" stroke="#58778d" strokeWidth="2"/>
        <circle cx="83" cy="49" r="4" fill="#415e73"/>
        <path d="m49 66 27 3-4 5-27-3Z" fill="#8ba4b3"/>
        <path d="m45 57 28 3" stroke="#49d6dc" strokeWidth="1.8"/>
      </> : null}
      {kind === "edm" ? <>
        <path d="m30 26 16-9 55 7-17 10Z" fill="#dce8ee" stroke="#7893a4"/>
        <path d="M30 26 84 34v40l-54-8Z" fill={`url(#${gradient})`} stroke="#9bb3c1"/>
        <path d="m84 34 17-10v39L84 74Z" fill={`url(#${dark})`} stroke="#7895a6"/>
        <path d="m39 32 36 5v23l-36-5Z" fill="#193349" stroke="#b9d3df"/>
        <path d="m44 37 26 4v15l-26-4Z" fill={`url(#${glass})`}/>
        <path d="m54 63 19 2v7l-19-2Z" fill="#839bab"/>
        <path d="m62 19 7 1v12l-7-1Z" fill="#405e71"/>
        <path d="M65 32v21" stroke={`url(#${cyan})`} strokeWidth="2" strokeDasharray="2 3"/>
        <path d="m59 51 12 2-4 5-12-2Z" fill="#c8d9e1"/>
      </> : null}
      {kind === "laser" ? <>
        <path d="m22 69 87 10v6l-87-10Z" fill={`url(#${dark})`} stroke="#819cab"/>
        <path d="M34 29 91 36v7l-57-7Z" fill="#e1ebf0" stroke="#7d98a9"/>
        <path d="m34 29 7-7 57 7-7 7Z" fill="#b7cbd6" stroke="#7894a6"/>
        <path d="m91 36 7-7v36l-7 8Z" fill={`url(#${dark})`}/>
        <path d="M41 36v29M90 43v26M41 65l49 5" stroke="#d9e7ed" strokeWidth="2"/>
        <path d="m58 40 9 1v11l-9-1Z" fill="#496b80" stroke="#d6e6ec"/>
        <path d="m62 52 2 10" stroke={`url(#${cyan})`} strokeWidth="2"/>
        <path d="m57 63 5 3 5-2" stroke="#4bd5e0" strokeWidth="1.5"/>
      </> : null}
      {kind === "weld" ? <>
        <path d="m24 68 79 9v7l-79-9Z" fill={`url(#${dark})`} stroke="#8199a7"/>
        <path d="m44 53 30 4 9 12-30-4Z" fill="#9cb0bd" stroke="#e2edf1"/>
        <path d="m65 21 9 4 8-5 5 5-8 8-8-3-8 10-6-5 7-9Z" fill={`url(#${gradient})`} stroke="#6b8799" strokeWidth="1.5"/>
        <path d="m74 32-6 13 4 2 8-13" fill="#425d71" stroke="#c7d8e1"/>
        <path d="m71 46-2 7" stroke={`url(#${cyan})`} strokeWidth="2"/>
        <path d="m68 52-4-5m8 7 4-5m-10 8-4-1m14 0 4 1" stroke="#ffe29d" strokeWidth="1.6" strokeLinecap="round"/>
        <path d="m49 58 32 5" stroke="#42b9c9" strokeWidth="1.5"/>
      </> : null}
      {kind === "press" ? <>
        <path d="m31 26 16-8 54 7-16 9Z" fill="#dce8ee" stroke="#7993a4"/>
        <path d="M31 26 85 34v39l-54-8Z" fill={`url(#${gradient})`} stroke="#96adbb"/>
        <path d="m85 34 16-9v39L85 73Z" fill={`url(#${dark})`} stroke="#6f8b9e"/>
        <path d="m42 32 32 5v6l-32-5Z" fill="#3c5a70"/>
        <path d="m49 43 18 3v13l-18-3Z" fill="#b4c8d2" stroke="#58768a"/>
        <path d="m55 43 6 1v16l-6-1Z" fill="#263f53"/>
        <path d="m40 63 39 6-6 5-39-6Z" fill="#8ca5b4"/>
        <path d="m89 44 7-4v15l-7 4Z" fill="#1b3448"/>
      </> : null}
      {kind === "cmm" ? <>
        <path d="m25 77 82 9-28 9-82-10Z" fill="#21394c" opacity=".9"/>
        <path d="M39 21h8v54h-8zM89 25h8v52h-8z" fill={`url(#${gradient})`} stroke="#d1e1e8"/>
        <path d="m39 21 8-5 50 5-8 5Z" fill="#e5eef2" stroke="#809aaa"/>
        <path d="m47 16 50 5v5l-50-5Z" fill="#7894a7"/>
        <path d="M43 33h50" stroke="#506d82" strokeWidth="2"/>
        <path d="M69 24v33l-4 8h8l-4-8" fill="#b2c7d2" stroke="#58768b"/>
        <path d="m57 72 28 3-5 5-28-3Z" fill="#9db4c0"/>
      </> : null}
      {kind === "finish" ? <>
        <path d="m27 33 17-9 59 7-17 10Z" fill="#d9e6ec" stroke="#7c98aa"/>
        <path d="M27 33 86 41v32l-59-8Z" fill={`url(#${gradient})`} stroke="#93aeba"/>
        <path d="m86 41 17-10v30L86 73Z" fill={`url(#${dark})`} stroke="#7895a6"/>
        <path d="m39 41 36 5v17l-36-5Z" fill={`url(#${glass})`} stroke="#7ccbd5"/>
        <path d="m44 57 27 4v5l-27-4Z" fill="#355a70"/>
        <path d="M49 35v-6m14 8v-6m14 8v-6" stroke="#e2f8fb" strokeWidth="2"/>
        <circle cx="96" cy="69" r="3" fill={`url(#${cyan})`}/>
      </> : null}
      {kind === "robot" ? <>
        <path d="m28 77 73 8-25 8-73-8Z" fill="#20384a" stroke="#7893a3"/>
        <path d="m52 72 6-5 11 2 4 7-8 6-12-2Z" fill={`url(#${gradient})`} stroke="#aec3ce"/>
        <path d="m62 68 7-24 8-3 4 5-7 6-4 21Z" fill={`url(#${gradient})`} stroke="#d1e1e8" strokeWidth="1.5"/>
        <circle cx="78" cy="43" r="6" fill="#1c3548" stroke="#d0e0e8" strokeWidth="2"/>
        <path d="m79 39 19-15 5 5-13 19-9 1Z" fill={`url(#${gradient})`} stroke="#d4e2e9" strokeWidth="1.5"/>
        <circle cx="100" cy="27" r="4" fill="#526f82" stroke="#d9e6ec"/>
        <path d="m101 27 8-9 4 3-6 10-4 1Z" fill="#92aab9" stroke="#d1e1e8"/>
      </> : null}
      <path d="m21 82 59 10 36-18" fill="none" stroke={`url(#${cyan})`} strokeWidth="1.1" opacity=".65"/>
    </> : <>
      {kind === "gauge" ? <>
        <path d="M30 27a32 32 0 0 0 0 52h20V68H34a17 17 0 1 1 0-30h16V27Z" fill={`url(#${gradient})`} stroke="#dbe7ed" strokeWidth="2"/>
        <path d="m50 38 42 5v10l-42-5Z" fill="#b7cbd6" stroke="#5f7a8d"/>
        <path d="m88 39 8-4v10l-8 8Z" fill={`url(#${dark})`}/>
        <path d="m49 43 39 5" stroke="#26465e" strokeWidth="2"/>
        <path d="m58 24 5 6m-9 0 5 5" stroke={`url(#${cyan})`} strokeWidth="2"/>
      </> : <>
        <path d="m48 18 22 2 13 12-9 12-13-4-12 12-8-6 11-15Z" fill={`url(#${gradient})`} stroke="#dce8ee" strokeWidth="1.6"/>
        <path d="m59 40 18 3 4 9-12-2-12 14-10-6Z" fill={`url(#${dark})`} stroke="#a9c0ce"/>
        <path d="m54 58 12 2-8 17-12-2Z" fill="#a6bdc9" stroke="#dce9ef"/>
        {kind === "drill" ? <path d="m50 59 6-3m-2 10 7-4m-2 10 7-4" stroke="#31556d" strokeWidth="2.5"/> : null}
        {kind === "reamer" ? <path d="m52 58 3-2m-1 9 4-2m0 7 4-2" stroke="#25485f" strokeWidth="3.2"/> : null}
        {kind === "tap" ? <path d="m52 59 8 2-7 3 8 2-7 3 8 2-7 3" fill="none" stroke="#2a4a60" strokeWidth="2"/> : null}
        {kind === "mill" ? <path d="m52 58 8 3-7 4 8 3-7 4 8 3" fill="none" stroke="#27465d" strokeWidth="2.2"/> : null}
        {kind === "boring" ? <path d="m49 54 21 4-3 5-21-4Z" fill="#d5e2e9" stroke="#49677d"/> : null}
        {kind === "insert" ? <path d="m52 60 12 2-8 10-10-5Z" fill="#d7a66b" stroke="#f2d7ac" strokeWidth="1.4"/> : null}
        {kind === "component" ? <circle cx="63" cy="35" r="13" fill="none" stroke="#c9dae2" strokeWidth="4"/> : null}
        <path d="m47 77 16 3 4 7-25-4Z" fill="#2d4d62" stroke="#7b97a9"/>
      </>}
    </>}
    <path d="m26 83 54 9" stroke="#c0d5df" strokeWidth=".9" opacity=".55"/>
    <circle cx="105" cy="17" r="2.2" fill={`url(#${cyan})`} opacity=".85"/>
  </svg>;
}

export function ProcessDirectoryArtwork({ label, category = "", className = "" }: { label: string; category?: string; className?: string }) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const description = (label + (category ? " · " + category : "")).trim();
  return <span className={"pd-artwork " + className} role="img" aria-label={description}>
    <ArtworkSvg label={label} category={category} id={"pd" + reactId}/>
  </span>;
}

export function processDirectoryArtworkSvgForName(label: string, category = "") {
  const slug = (label + category).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 34) || "process";
  return renderToStaticMarkup(<ArtworkSvg label={label} category={category} id={"pd-" + slug}/>);
}
