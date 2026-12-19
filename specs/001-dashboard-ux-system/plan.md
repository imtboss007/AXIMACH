# Implementation Plan: AXIMACH Dashboard Visual System and 19 UX Principles

**Branch**: `feat/aximach-creative-technique-intelligence` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Summary

Finish and validate the existing dashboard implementation in PR #34. Reuse the 25-preset Theme Studio model, dashboard CSS, saved motion preference, existing Motion runtime and shared Magic UI-derived NumberTicker. Correct remaining responsive/test regressions and validate the visible result across desktop and phone sizes. Do not expand this slice into an app-wide module restyle; that is feature 002.

## Technical Context

- **Language/Version**: TypeScript and JavaScript; repository baseline records React 19 and Vite.
- **Primary Dependencies**: Existing React, Motion, Lucide/Tabler, current Theme Studio, Playwright and Node test runner. No new runtime dependency planned.
- **Storage**: Existing browser preference keys; no manufacturing schema or persistence model change.
- **Testing**: `npm run build`, `npm run test:functional`, `npm run test:browser`, targeted `node --test` scripts and CI Android/Windows jobs as relevant.
- **Target Platform**: Existing web renderer, Electron shell and Capacitor/Android WebView.
- **Project Type**: Existing multi-platform React application.
- **Performance Goals**: No artificial action delay or continuous decorative render loop; bounded KPI/row transitions; low-end/reduced-motion fallback.
- **Constraints**: 44px mobile touch targets, no horizontal overflow at required viewports, preserve data and navigation contracts.
- **Scale/Scope**: Dashboard and its direct interaction surfaces; 25 named design styles and 19 tracked principles.

## Constitution Check

- Brownfield preservation: PASS — no schema, ID, API or tenant contract change is planned.
- Source/licence reuse: PASS — current NumberTicker attribution is retained; no package addition.
- Accessibility: PASS WITH VALIDATION OPEN — screen-reader text, live region and reduced-motion fallback exist in source; current-head checks must pass.
- Performance: PASS WITH VALIDATION OPEN — current Motion runtime is reused; mobile and browser acceptance remain open.
- Evidence: PASS — each completion claim is linked to source/tests and CI.
- Release authority: PASS — PR remains open/draft; no merge/deployment.

## Phase 0 — Research Findings

See [research.md](./research.md). Current architecture and implementation touchpoints were inspected on the active branch. No new library is justified for this slice.

## Phase 1 — Design

- The existing `src/visualExperience.mjs` is the style token authority for the 25 design styles.
- `src/aximachThemeStudio.ts` resolves persisted preference into root CSS variables.
- `src/ThemeStudio.tsx` owns style selection and preview/apply/cancel behavior.
- `src/InteractiveDashboard.tsx` owns dashboard presentation and navigation.
- `src/interactive-dashboard.css`, `src/interactive-dashboard-advanced.css` and `src/interactive-dashboard-creative.css` own dashboard-specific presentation.
- `src/visuals/NumberTicker.tsx` is the shared KPI number treatment.
- `src/experience/motionPrinciples.ts` holds bounded motion helpers.
- `tests/aximach-theme-studio.test.mjs`, `tests/aximach-react-flow-workspaces.test.mjs`, `tests/aximach-universal-module-experience.test.mjs` and `tests/aximach-browser-smoke.mjs` validate the slice.

No new domain entity, API contract or manufacturing table is required. See [data-model.md](./data-model.md).

## Project Structure

Existing source locations:

- `src/InteractiveDashboard.tsx`
- `src/visualExperience.mjs`
- `src/aximachThemeStudio.ts`
- `src/ThemeStudio.tsx`
- `src/visuals/NumberTicker.tsx`
- `src/experience/motionPrinciples.ts`
- `src/interactive-dashboard*.css`
- `src/App.tsx`
- `src/aximach-visual-fixes.css`
- `tests/aximach-theme-studio.test.mjs`
- `tests/aximach-react-flow-workspaces.test.mjs`
- `tests/aximach-universal-module-experience.test.mjs`
- `tests/aximach-browser-smoke.mjs`

## Complexity Tracking

No new application project, runtime, backend, data model or dependency is proposed. The separate workstreams in [../README.md](../README.md) keep the full creative-engineering initiative bounded.
