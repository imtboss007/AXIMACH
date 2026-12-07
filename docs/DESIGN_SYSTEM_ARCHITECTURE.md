# Design System Architecture

## Existing foundation

- Theme model and resolution: `src/aximachThemeStudio.ts`
- Theme editor and preview: `src/ThemeStudio.tsx`
- Global tokens and application styling: `src/aximach-theme-studio.css`
- Theme lifecycle and persistence: `src/App.tsx`
- Existing colour system: ten coordinated palettes, dark/light/system/custom modes.

## Visual Experience Engine — implemented

- Registry: `src/visualExperience.mjs`
- Type declarations: `src/visualExperience.d.mts`
- API: `DESIGN_STYLE_PRESETS`, `isDesignStyleId`, `resolveDesignStyleTokens`.
- 25 styles: Minimalist Premium, Swiss/Editorial, Enterprise SaaS, Glassmorphism, Neumorphism, Bento Grid, Brutalist, Neo-brutalism, Cyberpunk, Futuristic Sci-fi, Cinematic Dark, Luxury Metallic, Holographic, Organic/Liquid, Retro-futurism, Y2K, Terminal/Developer, Data-dense, Scientific/Technical, Spatial/3D, Generative Art, Editorial Storytelling, High-contrast Accessibility, Industrial Engineering and Mobile-first.
- Profile tokens: radius, shadow, font family, density, motion duration, border width and surface-treatment metadata.
- ThemePreference has an optional `designStyle` field. Existing saved preferences without it default to Industrial Engineering.
- Theme Studio renders a responsive, keyboard-operable selection grid with a live preview.
- The document root exposes `data-visual-style`; shared surfaces consume resolved CSS custom properties.

## Safety and scope

The registry is a fixed allowlist; no user/model-provided CSS or executable code is evaluated. The change does not modify manufacturing record schemas, IDs, APIs or navigation. No new runtime dependency was added.

## Current limitation

Profiles currently drive global style tokens and selected shared surface treatments. They are not yet bespoke variants for every legacy workspace component. Each profile still needs visual review across dashboard, registers, Route Flow, Process Map, Manufacturing Universe and mobile breakpoints.


## Module-surface coverage extension

The shared style-token layer also reaches verified classes in the current workspaces: dashboard cockpit panels and metrics, production chart panels, module record cards, mechanical-icon cards, API/integration directory cards, Route Flow stages and panels, Process Map graph/route cards, linked costing/timeline cards, inventory forms/registers and production panels. This is a presentation layer only; it does not alter manufacturing calculations, records or route relationships. Profile-by-profile visual acceptance on each screen remains required.
