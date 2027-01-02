# AXIMACH Creative Engineering — Spec of Specs

This roadmap decomposes the standing AXIMACH master creative-engineering prompt into independently reviewable Spec Kit workstreams. It is intentionally not a retroactive claim that every listed capability already exists.

## Governing sources

- `docs/MASTER_UI_UX_VFX_MOTION_CREATIVE_ENGINEERING_SPEC.md` — permanent user-supplied scope and acceptance mandate.
- `docs/CREATIVE_TECHNIQUE_INTELLIGENCE_AND_IMPLEMENTATION_REGISTER.md` — technique taxonomy, decision rules and manufacturing workflow mapping.
- `docs/MASTER_SOURCE_REGISTER.md` and `data/design-intelligence/source-repository-status.csv` — source inventory and evidence status.
- `docs/AXIMACH_VISUAL_REFERENCE_EXTENSION.md` — permanent owner-supplied service-section websites, navigation patterns and VFX effects.
- `.specify/memory/constitution.md` — proposed engineering guardrails; awaiting owner ratification.
- The existing application and tests are implementation evidence, not permission to silently change intended requirements.

## Workstream map

| ID | Feature | Primary result | Current state |
|---|---|---|---|
| 001 | [Dashboard design and 19 UX principles](./001-dashboard-ux-system/spec.md) | A visually coherent, responsive dashboard with every named style and mapped principle working | In progress in existing PR #34; latest CI still requires confirmation |
| 002 | [Application-wide visual system](./002-app-wide-visual-system/spec.md) | The selected style propagates coherently to all 22 module workspaces without breaking manufacturing semantics | Planned |
| 003 | [Repository and technique intelligence](./003-repository-technique-intelligence/spec.md) | Evidence-backed inventory, licence/compatibility decisions and actionable adoption mapping | Catalogue imported; repository verification and real adoption remain incomplete |
| 004 | [Motion, VFX and spatial capability platform](./004-motion-vfx-spatial-platform/spec.md) | Reusable, opt-in motion/VFX/3D capabilities with performance and reduced-motion fallbacks | Planned; includes the six owner-supplied website effects; existing Motion, 3D, SVG, Canvas/WebGL and React Flow are reuse candidates |
| 005 | [Responsive, accessibility and performance validation](./005-responsive-accessibility-performance/spec.md) | Multi-device acceptance across all relevant routes, accessibility and performance evidence | Partially present in CI; latest web acceptance requires revalidation |
| 006 | [Interactive experience lab](./006-interactive-experience-lab/spec.md) | A real in-app showcase of implemented styles, components, motion, VFX, 3D and accessibility examples | Planned; includes ten owner-supplied navigation patterns and ten website references |
| 007 | [Data visualisation and AI-native interfaces](./007-data-ai-interface-patterns/spec.md) | Grounded data/agent interface patterns with controlled execution, approval and observable states | Planned |

## Delivery order and dependencies

1. Finish 001 and obtain a green latest-head build, regression and browser result.
2. Build 002 on the shared theme tokens and reusable module presentation layer.
3. Run 003 in parallel with 002: verify source evidence, licenses and compatibility before selecting new code.
4. Build 004 using approved, verified candidates and existing runtime capabilities.
5. Run 005 continuously as a quality gate for 001–007, not as a final-only test.
6. Build 006 after the showcased components are real and stable.
7. Build 007 only against actual available data, backend capabilities and approval contracts; synthetic examples must be labelled.

## Rules for task execution

- Implement bounded task batches; do not ask one implementation run to absorb every workstream.
- Each task must reference concrete repository files and a test or evidence step.
- Mark a task complete only when the corresponding code or artifact exists. A separate validation task remains open until its check actually passes.
- Never equate catalogue presence, repository discovery, generated documentation, a passing unit test, a merged PR or a deployed release with one another.
- No paid dependency, runtime framework replacement, schema migration, merge or production deployment without explicit approval.
- If a feature is duplicated, unsuitable or blocked by licensing/performance/security constraints, record the reason and provide a compatible alternative rather than forcing it into AXIMACH.
