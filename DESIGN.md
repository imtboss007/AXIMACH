# AXIMACH Design Language
## Product visual source of truth

This file defines how AXIMACH should look and feel. Follow it together with \`AGENTS.md\` and \`.agents/skills/aximach-visual-engineering/SKILL.md\`.

- \`AGENTS.md\` defines engineering workflow, safety and repository rules.
- \`DESIGN.md\` defines visual direction, hierarchy, components, interaction and motion.
- The visual-engineering skill defines the review process and quality gates.
- Existing implemented theme tokens, component APIs and saved manufacturing data remain authoritative. Do not invent replacement values or re-theme a module in isolation.

## 1. Product identity

AXIMACH is a precision-manufacturing operating system for CNC/VMC, turning, grinding, EDM, fabrication, heat treatment, inspection, assembly, subcontracting, transport and factory coordination.

The visual language is **Industrial Engineering + Scientific/Technical**:

- Precise, calm, high-information and dependable.
- Inspired by engineering instruments, process travellers, machine controls, technical drawings and production planning.
- Designed for repeated daily use by owners, planners, engineers, supervisors, operators and quality teams.
- Visual emphasis follows manufacturing decisions: what is running, what is blocked, what is due, what is connected and what action is next.

Do not make AXIMACH resemble a generic AI dashboard, marketing landing page, gaming HUD or decorative sci-fi demo.

## 2. Visual hierarchy

Every operational screen must make these levels immediately understandable:

1. **Workspace identity** — where the user is and which factory/record scope is active.
2. **Operational status** — the current state, exception or important quantity.
3. **Primary task** — the most useful next action.
4. **Supporting context** — relationships, dates, ownership, resources and history.
5. **Secondary controls** — filters, exports, view switches and advanced options.

Use one clear visual anchor per view: a saved process graph, worklist, machine register, technical drawing, schedule, network or operational chart.

Do not give every heading, badge, metric and action equal visual weight. Avoid duplicate totals and repeated status labels.

## 3. Colour and themes

- Reuse the existing AXIMACH theme tokens and theme engine. Support the currently implemented themes rather than hard-coding one screenshot palette into all pages.
- Use the product's established navy/graphite/blue/cyan industrial surfaces as appropriate to the active theme.
- Reserve semantic colour for meaning: running, complete, planned, quality hold, rejected, warning, overdue, selected and error.
- Pair colour with text, symbols, line style or shape. Never make colour the only carrier of status.
- Use a bright accent for the primary action, selected state or important focus—not as decoration on every component.
- Keep text, controls, focus rings and graph connections readable against their actual rendered surfaces.
- Do not add arbitrary gradients, glowing blobs, neon outlines or coloured backgrounds behind ordinary data.

Use the CSS custom properties already exposed by the relevant theme/module. Avoid hard-coded colours in reusable components when a semantic token exists.

## 4. Typography and information density

Use the existing typography stack:

- Existing display face for workspace titles and prominent numeric hierarchy.
- Existing UI sans-serif for labels, body copy, forms and controls.
- Existing monospaced face for operation IDs, machine IDs, timestamps, codes and compact technical metadata.

Guidelines:

- Use sentence case for most headings and controls.
- Use uppercase, tracking and monospaced labels only for short technical metadata.
- Use tabular numerals for quantities, percentages, currency, dates and production counts.
- Keep body text readable at mobile widths.
- Avoid tiny low-contrast labels inside graph nodes.
- Do not use monospaced typography for long explanatory paragraphs.
- Do not italicise or decorate words just to create a premium appearance.

## 5. Layout and surfaces

- Prefer clear alignment, measured spacing and stable columns.
- Use cards only when they establish a meaningful entity or interaction boundary.
- Use compact rows, registers, tables and traveller-style sequences for dense manufacturing work.
- Do not wrap every label, control or number in an individual card.
- Avoid repetitive three-card or bento layouts when a direct register, list or graph is clearer.
- Prefer subtle borders and restrained elevation over nested shadows.
- Keep corner radii consistent with existing AXIMACH components; do not make industrial controls look like oversized consumer pills.
- Preserve useful whitespace, but do not waste the limited viewport with decorative hero sections.
- Make important action controls persistently reachable only when they are genuinely needed in that workflow.

## 6. Manufacturing graphs and route maps

Graphs represent saved manufacturing relationships, not decoration.

- Draw one visible connector for every relationship included in the current graph scope.
- Every directed relationship must have a clear arrowhead pointing into the receiving cell/node.
- Keep the line and arrow visible at normal zoom, including phone-sized viewports and the all-cells view.
- Place arrowheads in a layer that cannot be hidden by the SVG edge layer or node cards; keep the arrow outside the receiving card boundary.
- Preserve relationship-specific colour and dash patterns. The legend must explain these meanings.
- Prevent arrowheads, badges and labels from stacking into ambiguous piles.
- In dense factory-cell views, use compact lines and arrowheads as the primary direction cue. Show semantic relationship badges selectively (for example, on selected relationships) while retaining colour/dash semantics and the legend.
- In focused or detailed route views, richer relationship labels may be shown where they remain legible.
- Route direction must come from the saved source and target IDs, not inferred from screen placement alone.
- Never hide real relationships merely to improve performance.
- Zoom, pan, fit, selection and touch gestures must remain usable and predictable.
- Validate desktop, tablet, phone portrait, phone landscape, dense graphs, multiple edge types and overlapping routes.

For every graph visual change, verify rendered edge counts and actual visible arrow geometry—not only the presence of React Flow edge objects or SVG elements.

## 7. Components and interaction states

Every visible control must have a real, correctly scoped action.

Provide appropriate states for:

- Default.
- Hover.
- Focus-visible.
- Pressed.
- Selected.
- Disabled.
- Loading.
- Success.
- Warning.
- Error.
- Empty.
- Expanded/collapsed.

Use semantic HTML and accessible names. Support keyboard, pointer and touch interactions. Provide a visible label or tooltip where an icon is not self-explanatory. Do not use a decorative shape that looks clickable.

Prefer direct manipulation, clear feedback, reversible low-risk actions, forgiving search, inline validation and progressive disclosure. Use confirmations and human approval for consequential manufacturing or business-data writes.

## 8. Motion and visual effects

Use motion to explain a state change, route direction, selection, completion or spatial relationship.

- Reuse the existing Motion runtime and existing CSS transitions.
- Keep motion short, interruptible and responsive to the user's action.
- Respect both OS reduced-motion preference and AXIMACH's motion settings.
- Avoid continuous ambient motion on dense operational screens.
- Do not add a second animation library for effects already covered by Motion.
- Use Canvas/WebGL/3D/shaders only when the visual complexity clearly justifies their CPU, GPU, memory and battery cost.
- Do not block navigation or input with an ornamental preloader.
- Provide a useful non-animated state for every animated experience.

## 9. Data visualisation

- Use actual AXIMACH records and correct units.
- Clearly distinguish sample/demo data from live or saved production data.
- Keep labels, legends, tooltips and chart interactions readable.
- Use line style, marker shape or text alongside colour.
- Avoid fabricated KPIs, machine telemetry, OEE and performance claims.
- Retain the current ECharts, React Flow and table architecture unless a measured gap demonstrates a need to change it.

## 10. Responsive behaviour

Design for desktop, laptop, tablet, hybrid-touch devices and Android phones already supported by AXIMACH.

- Do not merely shrink a desktop layout.
- Preserve access to the primary task and its key context.
- Keep graph controls and touch targets reachable without covering graph content.
- Avoid clipped controls, accidental horizontal page overflow and labels that collapse into unreadable abbreviations.
- At phone widths, use focused graph clusters by default where that is the established interaction, but make an all-cells view available and fully legible.
- Respect safe areas, virtual keyboards, orientation changes and scrolling containers.

Use the repository's existing responsive breakpoints and Playwright matrix. Extend the matrix only when a specific device/layout failure requires it.

## 11. AI-generated and dynamic interfaces

Any AI-generated presentation must be rendered from an explicit allowlist of native AXIMACH components and validated structured data.

- Treat model output as untrusted input.
- Do not execute arbitrary generated JSX, HTML, scripts or CSS.
- Do not let generated interfaces bypass authentication, server-side authorization, schema validation or audit logging.
- Require a user-visible preview and explicit approval for consequential writes.
- Show provenance, freshness and uncertainty for AI-generated recommendations.
- Prefer a fixed, tested visual vocabulary over unlimited model-generated styling.

## 12. Anti-patterns

Avoid:

- Generic AI hero sections in operational workspaces.
- Excessive rounded cards or pills.
- Three icon cards repeated across every page.
- Decorative eyebrow labels above every heading.
- Unnecessary glow, blur, noise, grain or animated gradients.
- Random italics and all-caps.
- Tiny low-contrast technical labels.
- Fake live indicators or fabricated metrics.
- Ambiguous icons without labels.
- Animations that hide state changes or delay user actions.
- Decorative links, arrows or buttons that do not work.
- A graph that reports connections but does not visually show direction.
- Copying another brand's design tokens, assets or complete visual identity.

## 13. Visual acceptance checklist

Before marking a visual task complete:

- [ ] The screen serves a real AXIMACH workflow.
- [ ] The design matches the existing product identity and theme.
- [ ] Existing records, IDs, route relationships and actions are preserved.
- [ ] Hierarchy and primary action are clear.
- [ ] Text, icons, controls and semantic statuses are readable.
- [ ] Interactive controls work with mouse, keyboard and touch.
- [ ] Empty, loading, error and disabled states remain understandable.
- [ ] Reduced motion is respected.
- [ ] Phone portrait, phone landscape, hybrid-touch tablet and desktop are checked as relevant.
- [ ] Graph links and arrowheads are verified visually at the intended zoom levels.
- [ ] No unnecessary dependency or duplicate design system was introduced.
- [ ] The relevant Playwright, functional and build checks pass.

A successful build is not visual proof. Record screenshots or browser measurements when the environment provides them, and report visual verification separately from code/test verification.
