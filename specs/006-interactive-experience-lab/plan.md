# Implementation Plan: AXIMACH Interactive Experience Lab

**Branch**: `feat/aximach-experience-lab` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Summary
Create an optional Lab inside the existing application that demonstrates only real implemented AXIMACH components. Build on shared design tokens and the motion/VFX registry; a demo-only dependency must never become required by normal manufacturing pages.

## Technical Context
- **Language/Version**: Existing TypeScript, React and CSS.
- **Primary Dependencies**: Existing Theme Studio, experience registry, Motion, CSS/SVG/Canvas/WebGL.
- **Storage**: Existing preview preferences only; no manufacturing data persistence.
- **Testing**: Node tests and Playwright for controls, reset, navigation, responsive and fallback behavior.
- **Target Platform**: Web, Electron and Capacitor/Android.
- **Project Type**: Existing application module/workspace.
- **Performance Goals**: Lazy-load and pause hidden effects; no continuous render loop while closed.
- **Constraints**: Real previews only; synthetic content labelled; no production-data mutation.
- **Scale/Scope**: The 15 sections named in the master prompt, but only where a real capability exists.

## Constitution Check
PASS with conditions: optional, accurate and non-invasive; no fake interactivity or fabricated data.

## Project Structure
Existing routing in `src/App.tsx`; experience and VFX registry under `src/experience/`; current Theme Studio and scene components; new Lab components/tests under `src/` and `tests/` after design review.

## Phases
1. Inventory implemented demo-safe capabilities.
2. Define Lab registry and navigation.
3. Build design-style/component previews.
4. Add motion/VFX/3D previews after feature 004 contracts exist.
5. Add responsive, accessibility and performance comparisons.
6. Validate reset, lifecycle and production-data isolation.