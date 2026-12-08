---
name: aximach-visual-engineering
description: Use whenever changing AXIMACH graphics, visual design, motion, dashboards, 3D surfaces, component styling, responsive layouts, or UI polish. Applies an industrial manufacturing visual direction and evidence-based critique using selected principles from Unslop, Impeccable, Taste Skill, UI UX Pro Max and Emil Kowalski's design-engineering skills.
---

# AXIMACH Visual Engineering

## Mission

Make AXIMACH look and feel like a premium global manufacturing intelligence operating system—not a generic AI dashboard, landing-page template, or decorative sci-fi demo.

Preserve the user's existing workflows and manufacturing information. Improve clarity, hierarchy, speed, confidence and craft without turning every surface into an animation.

## Source references and licence notes

These projects were reviewed as design-engineering references. Their full repositories are not copied or installed into AXIMACH.

- [Unslop](https://github.com/heydamir/unslop) — CC BY 4.0. Attribution: Damir Sokolovsky, creator of Unslop. Its visual critique concepts are referenced; do not copy its skill text without preserving attribution and licence terms.
- [Impeccable](https://github.com/pbakaus/impeccable) — Apache-2.0. Reference for critique, polish, responsive/accessibility/performance audits and consistent design vocabulary.
- [Taste Skill](https://github.com/Leonxlnx/taste-skill) — MIT. Reference for product-specific visual direction and deliberate design decisions.
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — MIT. Reference for systematic UI patterns and platform-aware UX decisions. Do not install its CLI or Python dataset as a runtime dependency.
- [Emil Kowalski's design-engineering skills](https://github.com/attentiondotnet/emilkowalski_skills) — MIT. Reference for purposeful animation, interaction feedback and motion review.

No upstream command, plugin, agent, telemetry, or external service is required by this AXIMACH skill.

## AXIMACH visual principles

1. **Manufacturing identity first.** Use precision engineering, machining, metrology, process routing, materials, tooling, inspection and supply-network metaphors. Do not default to generic AI dashboards or abstract sci-fi heroes.
2. **One clear visual anchor per view.** Prefer a real manufacturing route, saved operation network, machine schematic or operational chart. Never add a decorative orb, hero illustration or 3D effect just to fill space.
3. **Quiet product chrome.** Application-wide settings belong in the Settings workspace. Dashboard and module screens must not display theme/customizer controls in their title bars or above the work content. Avoid decorative glows, gradient headlines, emoji labels, excessive uppercase, pill badges, nested cards and random icon tiles.
4. **Decision-first hierarchy.** Show live exceptions, current work, route state, quantity progress and the next useful action. Remove duplicate navigation, repeated totals and controls that users do not need on every visit.
5. **Real data, real units.** Never invent values, OEE, machine readings or route relationships. Every operational visual must use saved AXIMACH records or be labelled as a schematic/example.
6. **Purposeful colour.** Use the selected industrial theme as the base. Reserve saturated colour for selected state, safety, quality, overdue, warning and error; do not decorate every module with its own palette.
7. **Purposeful interaction.** Prefer direct selection, clear feedback, progressive disclosure, recognition over recall, poka-yoke and reversible low-risk actions. Do not repeat settings panels in operational workspaces.
8. **Motion as explanation.** Use shape morph, line draw, mask reveals, count-up and parallax only where they explain a process transition, focus change or data relationship. Avoid continuous motion on operational screens.
9. **Accessible by default.** Semantic controls, keyboard operation, visible focus, sufficient contrast, responsive touch targets, reduced-motion support and non-colour status cues are required.
10. **One AXIMACH system.** Reuse the existing React/Motion/WebGL stack, theme tokens and components. Do not install overlapping frameworks or copy entire component libraries into production.

## Selected repository-driven design method

- **Unslop** supplies the first-pass anti-generic critique: remove arbitrary gradients, repeated decorative cards, over-labelled UI and template-like hero structures.
- **Impeccable** supplies the critique/audit gate: rank hierarchy, responsiveness, theming, accessibility and performance issues before editing.
- **Taste Skill** supplies product-specific art direction. AXIMACH should remain industrial/technical rather than inherit a random fashionable aesthetic.
- **UI UX Pro Max** is a reference for style and pattern matching, not a second runtime design system.
- **Emil Kowalski skills** govern motion timing and review. Effects must be interruptible, ease out on entry and avoid distracting repeated movement.
- **Magic UI / Motion** remain the source-level animation component path. Reuse the existing NumberTicker and Motion rather than adding another runtime.
- **React Bits / Cult UI / Motion Primitives** remain selective source references. Their full component systems are not installed because of different Tailwind/shadcn conventions or component redistribution constraints. Adapt a useful component only after checking the exact source and licence.

The approved default direction for AXIMACH is **Industrial Engineering + Scientific/Technical**: titanium/graphite surfaces, measured typography, tabular numbers, thin engineering rules, connected operation topology and restrained status colour. Holographic/cinematic/shape treatments remain optional Settings previews, not the dashboard's default look.

## Motion decision framework

Before adding motion, answer:

- Does it explain a state change, hierarchy, spatial relationship or direct user action?
- Will users see it dozens or hundreds of times per day? If so, remove or minimize it.
- Can it be achieved with existing Motion or CSS rather than another library?
- Does it stop when offscreen or hidden?
- Does it honor OS reduced-motion preference and AXIMACH's own motion setting?
- Does it avoid blocking input, delaying navigation or consuming battery on Android?

Prefer short, direct feedback and ease-out for entrances. Animate only the properties needed. Avoid `transition: all`, continuous ambient animation on dense work screens, and animations that obscure manufacturing data.

## Required visual review

For each visual change:

1. Identify the exact screen, component, state and user task.
2. Inspect the existing code, CSS tokens and data source before changing it.
3. Capture or render the actual screen where a browser/screenshot environment is available. Do not claim visual verification if no screenshot was inspected.
4. Record the top three problems in priority order: hierarchy, readability, consistency, interaction, responsiveness, accessibility or performance.
5. Implement the smallest coherent improvement; do not redesign unrelated modules.
6. Compare before/after using a table:

| Before | After | Why |
|---|---|---|

7. Verify keyboard, pointer and touch behavior; empty/loading/error states; narrow viewport; reduced motion.
8. Run focused tests, functional suite and production build. Use browser/platform CI when affected.
9. Report visual checks separately from code/build checks.

## Graphics and 3D guardrails

- Keep the existing AXIMACH WebGL sphere and Visual Experience Studio unless a proven functional gap requires change.
- Use ECharts already installed for real operational analytics; do not add another chart library.
- Prefer SVG/CSS/Motion for small visual components. Use canvas/WebGL only when the visual complexity justifies its CPU/GPU cost.
- Avoid particle fields, shader effects, blur layers, large animated gradients and continuous rotations on dense manufacturing screens unless they provide a clear function and are disabled or reduced on low-power/mobile devices.
- Do not add a second 3D framework merely to reproduce an effect the current shell can already render.

## Final decision gate

A visual change is complete only when it improves a real user task, preserves AXIMACH data and module behavior, passes relevant tests, respects accessibility and reduced motion, and does not introduce an unjustified dependency.
