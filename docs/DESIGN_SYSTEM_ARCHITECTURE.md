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


## Universal workspace presentation controls — feature branch implementation

The separate feature branch adds src/experience/ModuleExperienceToolbar.tsx to the shared App.tsx workspace shell, above the lazy module content. The same presentation control is therefore available on the dashboard and each of the 22 existing module routes without duplicating individual module screens.

The toolbar controls:
- Information density: comfortable, balanced or compact.
- Workspace width: standard or expanded.
- Control size: standard or 44px touch targets.

Preferences are normalized and saved separately under aximach.module.experience.v1; they do not read or write manufacturing data. CSS applies changes through root data-ax attributes and includes a narrow-screen layout. This is a global presentation profile, not independent per-module business state. Existing theme palettes and 25 design-language profiles remain in Theme Studio.

Acceptance boundary: the implementation is committed on the feature branch; branch CI and real device visual review remain pending at this documentation revision. The profile is not claimed to be visually perfect on every module until tested.


## Settings and dashboard hierarchy — 8 December 2026

System appearance, motion, VFX, density, workspace width, touch targets, dashboard defaults and 3D geometry are owned by the dedicated Settings route in the application rail. No global presentation toolbar appears above module content, and Theme Studio is launched only from Settings.

The Dashboard has four operational lenses and does not contain a separate Workspaces or visual-customizer destination; the existing application rail and Module Explorer own module navigation. The primary visual anchor in Command is the actual saved-operation Operations Atlas, supported by live status metrics, the work queue and selected-operation details.

The approved visual direction is Industrial Engineering / Scientific Technical: titanium/graphite surfaces, measured typography, tabular numerals, thin engineering rules and selective status colour. The default dashboard does not use a decorative sphere hero or ambient holographic effects. The 3D Command Centre remains a dedicated spatial tool; its starting geometry and rotation preferences are configured in Settings.
