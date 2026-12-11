# Data Model: Dashboard Visual System

## Scope decision

No new manufacturing data model, database table, API field or persisted record is required for this feature.

## Existing presentation state

| Concept | Existing source | Purpose | Change |
|---|---|---|---|
| Design style ID | `ThemePreference.designStyle` in `src/aximachThemeStudio.ts` | Selects one of 25 presentation styles | Reuse |
| Resolved style tokens | `resolveDesignStyleTokens` in `src/visualExperience.mjs` | Palette, typography, radius, density, motion duration and component variant | Reuse; fix gaps only |
| Dashboard motion mode | Existing dashboard experience preference | Balanced, Expressive or Reduced | Reuse |
| OS motion preference | Motion's `useReducedMotion` | Overrides selected dashboard mode | Preserve |
| KPI values | Values derived from `useManufacturingData` and `activeRows` | Operational overview | Do not persist new KPI copies |
| Operation selection | Existing operation ID and navigation context | Selected card and destination module | Preserve |

## Invariants

- A style identifier is presentation metadata, never a manufacturing record identifier.
- Do not write style/motion settings into production data entities.
- KPI numbers must be derived from actual active records and calculations already in the dashboard.
- Screen-reader announcement content must reflect the same numeric value as the visual ticker.
- Unknown style IDs resolve to the documented Industrial Engineering fallback.
