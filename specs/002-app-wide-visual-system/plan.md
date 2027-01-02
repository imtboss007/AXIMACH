# Implementation Plan: AXIMACH Application-Wide Visual System

**Branch**: `feat/aximach-app-wide-visual-system` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Summary

Extend the existing Theme Studio token model across all 22 module workspaces through shared, semantic CSS tokens and reusable presentation primitives. Do not replace module layouts or change manufacturing behavior. Audit hard-coded colour and spacing first, then migrate modules in small groups with screenshot and regression evidence.

## Technical Context

- **Language/Version**: Existing TypeScript, React and CSS.
- **Primary Dependencies**: Existing Theme Studio, `src/aximachThemeStudio.ts`, `src/visualExperience.mjs`, existing component styles; no new runtime library assumed.
- **Storage**: Existing preference store only.
- **Testing**: Node test runner, Playwright browser smoke, visual-experience and functional regressions.
- **Target Platform**: Web, Electron and Capacitor/Android.
- **Project Type**: Existing multi-platform React application.
- **Performance Goals**: Shared CSS variables and tokens; no per-record style recomputation or heavy effects in dense modules.
- **Constraints**: Preserve semantic status and process colours; preserve existing data and module contracts.
- **Scale/Scope**: 22 module workspaces × 25 visual styles, with representative surface matrix.

## Constitution Check

Pass with conditions: preserve manufacturing truth, reuse single preference store, maintain accessibility, reuse current stack and validate every migration batch. Any semantic-colour change requires explicit evidence and test review.

## Project Structure

- Theme source: `src/aximachThemeStudio.ts`, `src/visualExperience.mjs`, `src/ThemeStudio.tsx`, `src/App.tsx`.
- Shared styles: `src/aximach-theme-studio.css`, `src/experience/experience.css`, `src/experience/moduleExperience.css`, `src/aximach-visual-fixes.css`.
- Module workspaces: existing `src/*Workspace.tsx` and module-specific CSS.
- Tests: existing `tests/aximach-theme-studio.test.mjs`, `tests/aximach-visual-experience-engine.test.mjs`, `tests/aximach-browser-smoke.mjs` and new cross-module style tests.

## Phased Approach

1. Audit hard-coded palette, semantic colour and token consumption.
2. Define shared token contract and module-level semantic token boundary.
3. Migrate shared headers, panels, buttons, forms, tables, statuses and popovers.
4. Migrate specialized chart, graph, 3D and data-dense surfaces without changing their semantics.
5. Exercise all 25 presets against representative module/viewport matrix.
6. Converge remaining exceptions and record deliberate style-specific overrides.
