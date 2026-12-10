export type DesignStyleId =
 | "minimalist-premium" | "swiss-editorial" | "enterprise-saas" | "glassmorphism" | "neumorphism"
 | "bento-grid" | "brutalist" | "neo-brutalism" | "cyberpunk" | "futuristic-sci-fi"
 | "cinematic-dark" | "luxury-metallic" | "holographic" | "organic-liquid" | "retro-futurism"
 | "y2k" | "terminal-developer" | "data-dense" | "scientific-technical" | "spatial-3d"
 | "generative-art" | "editorial-storytelling" | "high-contrast" | "industrial-engineering" | "mobile-first";
export const DESIGN_STYLE_PRESETS: Array<{id:DesignStyleId;label:string;description:string;surfaceTreatment:string}>;
export function isDesignStyleId(value:unknown):value is DesignStyleId;
export function resolveDesignStyleTokens(styleId:unknown,options?:{reducedMotion?:boolean}):{
 radiusSm:string;radiusMd:string;radiusLg:string;shadow:string;fontFamily:string;density:string;
 motionDuration:string;borderWidth:string;accent:string;secondaryAccent:string;tertiaryAccent:string;
 iconTreatment:string;componentVariant:string;motionEnabled:boolean;label:string;surfaceTreatment:string;
};
