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


## System Settings workspace — current feature-branch implementation

System appearance, motion, VFX, density, workspace width, touch targets, dashboard defaults and 3D geometry are routed through the dedicated Settings workspace in `src/SettingsWorkspace.tsx`. `src/App.tsx` lazy-loads this system destination from the application rail and command palette; it is not counted among the 22 manufacturing modules.

The legacy `src/experience/ModuleExperienceToolbar.tsx` component remains in the source tree for compatibility/history, but the application shell no longer mounts it. The header and navigation rail no longer expose duplicate Theme Studio launchers. Theme Studio is opened from Settings / Appearance; global motion/VFX controls are owned by Settings / Motion & effects.

Preference keys remain compatible:
- `aximach.module.experience.v1` for density, width and touch controls.
- `aximach.dashboard.experience.v2` for dashboard view, background and visibility preferences.
- `aximach.command-centre.orb.preferences.v1` and `aximach.orb.preferences.v1` for the existing 3D sphere settings.

These preferences are presentation-only and do not modify manufacturing records. Settings changes to density also synchronize the existing dashboard density field so the two surfaces remain consistent.

Acceptance boundary: shell wiring and corresponding automated source/browser checks have been updated on the feature branch. Latest-head CI and mobile/browser execution remain the acceptance gate; do not claim this slice passed until those jobs complete.



## Settings and dashboard hierarchy — 8 December 2026

System appearance, motion, VFX, density, workspace width, touch targets, dashboard defaults and 3D geometry are owned by the dedicated Settings route in the application rail. No global presentation toolbar appears above module content, and Theme Studio is launched only from Settings.

The Dashboard has four operational lenses and does not contain a separate Workspaces or visual-customizer destination; the existing application rail and Module Explorer own module navigation. The primary visual anchor in Command is the actual saved-operation Operations Atlas, supported by live status metrics, the work queue and selected-operation details.

The approved visual direction is Industrial Engineering / Scientific Technical: titanium/graphite surfaces, measured typography, tabular numerals, thin engineering rules and selective status colour. The default dashboard does not use a decorative sphere hero or ambient holographic effects. The 3D Command Centre remains a dedicated spatial tool; its starting geometry and rotation preferences are configured in Settings.
