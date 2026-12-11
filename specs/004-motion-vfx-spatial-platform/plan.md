# Implementation Plan: AXIMACH Motion, VFX and Spatial Capability Platform

**Branch**: `feat/aximach-motion-vfx-platform` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Summary

Consolidate motion and spatial capabilities around the existing project stack. Build a small capability registry, lifecycle/visibility controls and device-quality fallbacks before adding more effects. Keep expensive visual experiences behind an optional surface and reuse existing 3D, SVG, Canvas/WebGL and graph components.

## Technical Context

- **Language/Version**: Existing TypeScript, React and CSS.
- **Primary Dependencies**: Current `motion` package, CSS, SVG, Canvas/WebGL, React Flow and existing 3D components. Other libraries are candidates only, not pre-approved dependencies.
- **Storage**: Existing experience preferences only; no manufacturing model change.
- **Testing**: Node tests, Playwright, existing Android WebView probe and performance/browser diagnostics.
- **Target Platform**: Web, Electron and Capacitor/Android.
- **Project Type**: Existing multi-platform React application.
- **Performance Goals**: No permanent hidden animation loops; pause when hidden; bounded frame/memory usage; graceful no-WebGL fallback.
- **Constraints**: Reduced-motion, licence, device support and real-data truth.
- **Scale/Scope**: Shared motion/VFX registry plus 3D/graph routes and optional Experience Lab.

## Constitution Check

Pass with conditions: reuse existing runtime first; effects must be task-appropriate; OS reduced-motion wins; high-cost features are opt-in and lazy; licence and security evidence precede reuse.

## Project Structure

- `src/experience/` — existing runtime, controls, motion principles and VFX registry.
- `src/ProcessScene3D.tsx`, `src/DashboardDataOrb.tsx`, `src/AXIMACHOrb.tsx` — existing spatial/3D surfaces.
- `src/ManufacturingRelationshipEdge.tsx`, `src/ManufacturingGraphCanvas.tsx` — existing graph rendering.
- `src/aximach-visual-fixes.css` and existing scene styles.
- `tests/` — Node, Playwright and Android acceptance.

## Phases

1. Audit capability lifecycle and current VFX registry.
2. Define configuration, quality tiers, reduced-motion, visibility and cleanup contracts.
3. Consolidate repeated motion patterns and add only missing task feedback.
4. Gate optional shader/particle/3D scenes by visibility and capability.
5. Validate performance and fallback behavior on web and Android WebView.
