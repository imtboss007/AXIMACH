# Experience Lab navigation pattern decisions

**Audit date:** 13 December 2026  
**Decision scope:** The ten owner-supplied navigation patterns in `src/experience/AdditionalDesignLab.tsx`. These are local demonstrations. They are not alternative production routes or a replacement for the existing command rail, module explorer or mobile navigation.

## Existing production navigation contract

Source review of `src/App.tsx` confirms these existing owners and behaviours:

- `#aximach-navigation` remains the module navigation root.
- `commandOpen` owns the command palette; Ctrl/Cmd+K opens it and Escape closes it.
- `moduleExplorerOpen` owns the searchable/domain-filtered module explorer.
- `mobileNavOpen` owns the mobile navigation drawer. Selecting a module closes it.
- `selectModule` closes the explorer, mobile drawer and command palette, resets the destination scroll position and preserves the contextual return target when entering Route Flow.
- Route Flow has an explicit return target rather than a generic return to the dashboard.
- The mobile navigation path includes touch-start/click handling for Android WebView compatibility.

No production route, module ID, permission, context or navigation hierarchy was changed by the Experience Lab previews.

## Ten-pattern decision register

| # | Owner pattern | Decision | Production mapping / gap | Rationale |
|---:|---|---|---|---|
| 1 | Morphing navigation | REFERENCE-ONLY | Existing command rail and module navigation already provide compact, persistent navigation. | Use the local preview to compare motion and shape only; do not add a second rail. |
| 2 | Top morphing navigation | REFERENCE-ONLY | Existing global header and command-palette entry point provide the top-level context. | Avoid a second global navigation control. |
| 3 | Layered drawer | IMPLEMENT — LAB ONLY | The preview renders a local layered treatment; the production equivalent remains the current module explorer + contextual panels. | Demonstrates hierarchy without making the entire module directory modal. |
| 4 | Right side drawer | REFERENCE-ONLY | Production workspaces already own contextual inspectors and focus panels, including the Operations Atlas inspector. | Reuse module-owned inspectors; do not create another universal detail drawer. |
| 5 | Bottom morphing navigation | REFERENCE-ONLY | The existing mobile navigation remains the supported navigation surface; the preview is for treatment comparison. | A second bottom dock would duplicate route selection and compete with mobile task controls. |
| 6 | Serif side drawer | REJECT — PRODUCTION | No production equivalent planned. | Decorative serif navigation conflicts with high-density engineering labels and scan speed. Kept only as a local visual reference. |
| 7 | Diagonal full screen | DEFER — PRODUCTION | No production route is mapped to a clipped full-screen transition. | Requires more focus-boundary, scroll and small-screen validation than it adds to operational navigation. |
| 8 | Minimal top morph | IMPLEMENT — EXISTING COMMAND ENTRY | The command palette already supplies a minimal global jump/search affordance with Ctrl/Cmd+K and Escape. | Keep one command entry and preserve its keyboard contract; no duplicate control. |
| 9 | Page drop navigation | DEFER — PRODUCTION | Module changes continue through the established route switch. | Full-page drop transitions add movement and scroll uncertainty to dense workspaces. |
| 10 | Push-down drawer | DEFER — PRODUCTION | Production uses a contained drawer/overlay and controlled workspace scroll. | Pushing down a long operational canvas risks layout movement and loss of working context. |

## Active Lab preview behaviour

All ten options have an individual `.axnav-0` through `.axnav-9` treatment in `src/experience/showcase.css`. The controls change the displayed treatment and the sample drawer's open/closed state; choosing a sample destination only updates local preview feedback. It does not call the production `selectModule` handler.

Keyboard and touch contract for the preview:

- The navigation trigger is a native button with `aria-expanded` and `aria-controls`.
- Enter/Space use native button activation. The sample drawer is a named group, not an ARIA menu with unimplemented menu-key semantics.
- Escape closes the open preview drawer. Focus returns to the trigger when it closes.
- Drawer buttons have a 44px minimum block size; no gesture is required to reach an item.
- The preview uses the shared focus-visible treatment and `prefers-reduced-motion: reduce` CSS rules.
- Production module selection continues to own the actual route and context state.

## Regression coverage

`tests/aximach-visual-experience-engine.test.mjs` verifies:

- All ten owner labels are present in the preview control.
- Each index 0–9 has a corresponding CSS treatment.
- The drawer exposes `aria-expanded`/`aria-controls` and a named group.
- Escape closes the drawer and focus is restored to the trigger.
- Drawer controls use at least a 44px target size.
- Reduced-motion rules remain present.
- The production navigation handler and module route contract are not imported by the preview component.

The preview remains clearly labelled as a functional local demonstration. It is not represented as a production implementation of ten separate navigation systems.
