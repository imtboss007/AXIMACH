export const DESIGN_STYLE_PRESETS = [
{id:"minimalist-premium",label:"Minimalist Premium",description:"Quiet surfaces, generous whitespace and precise hierarchy",surfaceTreatment:"flat"},
{id:"swiss-editorial",label:"Swiss / Editorial",description:"Grid-led typography and strong alignment",surfaceTreatment:"editorial"},
{id:"enterprise-saas",label:"Modern Enterprise SaaS",description:"Balanced density and dependable controls",surfaceTreatment:"flat"},
{id:"glassmorphism",label:"Glassmorphism",description:"Translucent layered surfaces with restrained blur",surfaceTreatment:"glass"},
{id:"neumorphism",label:"Neumorphism",description:"Soft inset and raised surface treatment",surfaceTreatment:"neumorphic"},
{id:"bento-grid",label:"Bento Grid",description:"Modular dashboard panels with clear grouping",surfaceTreatment:"bento"},
{id:"brutalist",label:"Brutalist",description:"Hard edges, high contrast and raw structure",surfaceTreatment:"brutalist"},
{id:"neo-brutalism",label:"Neo-brutalism",description:"Bold borders and offset graphic depth",surfaceTreatment:"neo-brutal"},
{id:"cyberpunk",label:"Cyberpunk",description:"High-energy accents and technical contrast",surfaceTreatment:"neon"},
{id:"futuristic-sci-fi",label:"Futuristic Sci-fi",description:"Instrument-panel hierarchy and precise geometry",surfaceTreatment:"technical"},
{id:"cinematic-dark",label:"Cinematic Dark",description:"Deep surfaces and restrained atmospheric depth",surfaceTreatment:"cinematic"},
{id:"luxury-metallic",label:"Luxury Metallic",description:"Brushed-metal palette and polished edges",surfaceTreatment:"metal"},
{id:"holographic",label:"Holographic",description:"Iridescent accents over controlled dark surfaces",surfaceTreatment:"holographic"},
{id:"organic-liquid",label:"Organic / Liquid",description:"Softer asymmetric surfaces and flowing rhythm",surfaceTreatment:"organic"},
{id:"retro-futurism",label:"Retro-futurism",description:"Instrument-inspired geometry and warm accents",surfaceTreatment:"retro"},
{id:"y2k",label:"Y2K",description:"Glossy digital forms and compact chrome cues",surfaceTreatment:"gloss"},
{id:"terminal-developer",label:"Terminal / Developer",description:"Monospaced technical workspace and crisp lines",surfaceTreatment:"terminal"},
{id:"data-dense",label:"Data-dense Dashboard",description:"Compact spacing for high-volume operational data",surfaceTreatment:"compact"},
{id:"scientific-technical",label:"Scientific / Technical",description:"Measured labels, neutral surfaces and exact units",surfaceTreatment:"technical"},
{id:"spatial-3d",label:"Spatial / 3D",description:"Layered depth and spatially grouped controls",surfaceTreatment:"spatial"},
{id:"generative-art",label:"Generative Art",description:"Procedural visual accents with legible controls",surfaceTreatment:"generative"},
{id:"editorial-storytelling",label:"Editorial Storytelling",description:"Narrative hierarchy and calm reading rhythm",surfaceTreatment:"editorial"},
{id:"high-contrast",label:"High-contrast Accessibility",description:"Stronger separation and clear interaction states",surfaceTreatment:"contrast"},
{id:"industrial-engineering",label:"Industrial Engineering",description:"Manufacturing-first density, materials and metrology cues",surfaceTreatment:"industrial"},
{id:"mobile-first",label:"Mobile-first Consumer",description:"Touch-first spacing and compact navigation",surfaceTreatment:"mobile"}
];
const STYLE_TOKENS = {
"minimalist-premium":["5px","10px","14px","0 8px 28px rgba(12,24,38,.08)","Inter, ui-sans-serif, system-ui, sans-serif","spacious","180ms","1px"],
"swiss-editorial":["2px","3px","5px","0 2px 0 rgba(20,30,40,.08)","Arial, Helvetica, sans-serif","comfortable","140ms","1px"],
"enterprise-saas":["6px","9px","12px","0 5px 18px rgba(20,38,60,.09)","Inter, ui-sans-serif, system-ui, sans-serif","comfortable","160ms","1px"],
"glassmorphism":["9px","14px","18px","0 12px 36px rgba(0,0,0,.18)","Inter, ui-sans-serif, system-ui, sans-serif","comfortable","220ms","1px"],
"neumorphism":["12px","17px","22px","7px 7px 16px rgba(0,0,0,.18),-5px -5px 13px rgba(255,255,255,.08)","Inter, ui-sans-serif, system-ui, sans-serif","comfortable","220ms","0px"],
"bento-grid":["8px","12px","16px","0 7px 22px rgba(20,38,60,.10)","Inter, ui-sans-serif, system-ui, sans-serif","spacious","180ms","1px"],
"brutalist":["0px","0px","0px","4px 4px 0 rgba(0,0,0,.9)","Arial Black, Impact, sans-serif","comfortable","90ms","2px"],
"neo-brutalism":["2px","4px","6px","5px 5px 0 currentColor","Arial, Helvetica, sans-serif","comfortable","110ms","2px"],
"cyberpunk":["2px","4px","7px","0 0 16px rgba(0,220,255,.18)","ui-monospace, SFMono-Regular, monospace","comfortable","130ms","1px"],
"futuristic-sci-fi":["3px","6px","9px","0 0 18px rgba(60,170,220,.12)","Inter, ui-sans-serif, system-ui, sans-serif","comfortable","150ms","1px"],
"cinematic-dark":["7px","11px","15px","0 18px 42px rgba(0,0,0,.32)","Inter, ui-sans-serif, system-ui, sans-serif","spacious","240ms","1px"],
"luxury-metallic":["4px","7px","11px","0 7px 24px rgba(0,0,0,.18)","Georgia, 'Times New Roman', serif","spacious","200ms","1px"],
"holographic":["8px","12px","16px","0 0 24px rgba(120,100,255,.2)","Inter, ui-sans-serif, system-ui, sans-serif","comfortable","240ms","1px"],
"organic-liquid":["14px","20px","26px","0 10px 26px rgba(18,50,40,.12)","Nunito, ui-rounded, system-ui, sans-serif","spacious","260ms","1px"],
"retro-futurism":["3px","6px","9px","0 4px 0 rgba(20,20,20,.2)","'Courier New', monospace","comfortable","170ms","1px"],
"y2k":["12px","17px","22px","0 8px 20px rgba(70,90,160,.18)","Arial, Helvetica, sans-serif","comfortable","180ms","1px"],
"terminal-developer":["0px","2px","3px","none","ui-monospace, SFMono-Regular, Consolas, monospace","compact","100ms","1px"],
"data-dense":["3px","5px","7px","none","Inter, ui-sans-serif, system-ui, sans-serif","compact","100ms","1px"],
"scientific-technical":["2px","4px","6px","0 2px 8px rgba(20,38,60,.06)","Inter, ui-sans-serif, system-ui, sans-serif","compact","120ms","1px"],
"spatial-3d":["9px","14px","18px","0 16px 38px rgba(0,0,0,.2)","Inter, ui-sans-serif, system-ui, sans-serif","spacious","260ms","1px"],
"generative-art":["10px","15px","20px","0 10px 30px rgba(80,70,150,.16)","Inter, ui-sans-serif, system-ui, sans-serif","spacious","260ms","1px"],
"editorial-storytelling":["2px","5px","8px","0 3px 12px rgba(20,30,40,.06)","Georgia, 'Times New Roman', serif","spacious","190ms","1px"],
"high-contrast":["0px","2px","4px","0 0 0 2px currentColor","Arial, Helvetica, sans-serif","comfortable","0ms","2px"],
"industrial-engineering":["5px","8px","12px","0 8px 22px rgba(10,28,45,.14)","Inter, 'Segoe UI', sans-serif","comfortable","150ms","1px"],
"mobile-first":["10px","14px","18px","0 5px 18px rgba(10,28,45,.12)","Inter, ui-sans-serif, system-ui, sans-serif","spacious","160ms","1px"]
};
export function isDesignStyleId(value) {
  return typeof value === "string" && DESIGN_STYLE_PRESETS.some(item => item.id === value);
}
export function resolveDesignStyleTokens(styleId, options = {}) {
  const id = isDesignStyleId(styleId) ? styleId : "industrial-engineering";
  const [radiusSm,radiusMd,radiusLg,shadow,fontFamily,density,motionDuration,borderWidth] = STYLE_TOKENS[id];
  const reducedMotion = options.reducedMotion === true;
  return {radiusSm,radiusMd,radiusLg,shadow,fontFamily,density,motionDuration:reducedMotion ? "0ms" : motionDuration,borderWidth,motionEnabled:!reducedMotion,label:DESIGN_STYLE_PRESETS.find(item=>item.id===id).label,surfaceTreatment:DESIGN_STYLE_PRESETS.find(item=>item.id===id).surfaceTreatment};
}
