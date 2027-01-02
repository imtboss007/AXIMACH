# Component Master — open-source UI source review

## Scope

This review is specific to the AXIMACH Component Master workflow. The goal is a fast, legible manufacturing register on Android and desktop, not a marketing page or an animation showcase.

The current application uses React 19, its existing CSS design system, Lucide icons and the existing Motion dependency. It does not currently use Tailwind CSS, Panda CSS, shadcn/ui, Ark UI or Radix UI.

## Sources inspected

| Source | Repository evidence inspected | Licence / delivery model | Decision for Component Master |
|---|---|---|---|
| Spell UI | README and package.json at https://github.com/xxtomm/spell-ui | MIT. React/Tailwind component source; package includes Base UI and Radix dependencies. | Do not add the whole system. Its styling/runtime assumptions do not match the current custom-CSS stack; the register needs clear data hierarchy, not animated landing-page components. |
| 8bitcn | README, package.json and license.md at https://github.com/TheOrcDev/8bitcn-ui | MIT; copy-and-paste components built on shadcn/ui. | Keep as a reference, not the visual direction. Pixel-art chrome is an intentional retro style and would make an industrial master-data register less legible. |
| Park UI | README, package.json and LICENSE at https://github.com/chakra-ui/park-ui | MIT; built on Ark UI and Panda CSS. | Do not add a second styling system. Its dependency and recipe architecture would be disproportionate for this screen. |
| React Bits | README, package.json and LICENSE.md at https://github.com/DavidHDev/react-bits | MIT plus Commons Clause; free animated components, with restrictions on selling or redistributing the components themselves. | Not selected. Animation is not the problem being solved here, and the licence condition deserves additional legal review before shipping source components in a commercial product. |
| Motion Primitives | README and package.json at https://github.com/ibelick/motion-primitives | README identifies MIT; built around Motion and Tailwind, and the repository package targets React 18. | Not selected. The project already has Motion; adding Tailwind and another component layer would increase complexity without improving the simple register. |
| Magic UI | README at https://github.com/magicuidesign/magicui | MIT; component/registry source geared toward Tailwind and shadcn-style projects. | Not selected for this task. Most of the visual effects are unnecessary for a data-entry register. |
| Craftwork / Planes | https://craftwork.design/components and https://useplanes.com/ | Component availability and asset terms vary; individual entitlement and commercial-use conditions need checking. | No assets copied. Do not use paid or unclear-licence assets without verifying the exact component terms. |

## Decision

No additional UI package was installed. This is intentional, not an omission: the examined libraries introduce styling or primitive layers that AXIMACH does not currently use, and the task is to remove visual complexity.

The implementation uses the existing React/CSS stack and semantic browser controls for the selected patterns:

- **Simple / Advanced segmented control:** explicit, accessible mode choice; Simple is always the entry state.
- **Progressive disclosure:** optional drawing, revision, price and notes fields stay closed until requested.
- **Compact parts register:** one row per component, with only Edit and Process Plan as everyday actions; other actions stay under More.
- **Collapsed engineering catalogue:** mechanical icon inventory is available from Advanced mode but never expands into a long default page.
- **Mobile action stack:** view control, costing action (Advanced only) and Add action occupy separate full-width rows.
- **Re-entry reset:** leaving and reopening Component Master restores Simple mode and clears hidden advanced filters, including stale settings from previous builds.

## Implementation locations

- `src/ManufacturingMasterWorkspace.tsx` — view state, quick-entry form, row actions, advanced filters and module re-entry reset.
- `src/company-directory.css` — mobile layout, compact register rows, toolbar and collapsed catalogue.
- `tests/aximach-component-master.test.mjs` — source-level regression contracts.
- `tests/aximach-browser-smoke.mjs` — browser acceptance for stale Advanced preference, mode switching, collapsed catalogue, optional fields and re-entry.

## Dependency decision

No new dependency was added. The existing React state, CSS, and native `details/summary` semantics are sufficient for this workflow and avoid increasing Android WebView bundle weight or creating a second styling system.
