---
name: AXIMACH Specialist Repair Team
description: Uses three isolated Copilot specialist agents to repair the mobile Factory Floor arrow overlap and audit filters, transport layout, Android compatibility, and release evidence for AXIMACH PR 34
private: true
emoji: "🧭"
on:
  push:
    branches:
      - feat/aximach-creative-technique-intelligence
    paths:
      - "docs/engineering/AXIMACH_AGENT_REVIEW_PROTOCOL.md"
  workflow_dispatch:
engine:
  id: copilot
permissions:
  contents: read
  issues: read
  pull-requests: read
  actions: read
  copilot-requests: none
max-turns: 70
max-ai-credits: 1800
max-daily-ai-credits: 3600
timeout-minutes: 35
strict: true
runtimes:
  node:
    version: "22"
tools:
  github:
    mode: local
    toolsets: [default, actions, issues]
  edit:
  bash:
    - "git:*"
    - "node:*"
    - "npm:*"
    - "npx:*"
    - "cat:*"
    - "grep:*"
    - "find:*"
    - "sed:*"
    - "ls:*"
    - "pwd"
    - "mkdir:*"
network:
  allowed:
    - registry.npmjs.org
    - github.com
    - raw.githubusercontent.com
safe-outputs:
  create-pull-request:
    base-branch: feat/aximach-creative-technique-intelligence
    allowed-base-branches:
      - feat/aximach-creative-technique-intelligence
    branch-prefix: "agent/aximach-specialist/"
    title-prefix: "[AXIMACH specialist fix] "
    draft: true
    if-no-changes: ignore
    max: 1
    protected-files:
      exclude:
        - .github/workflows/**
        - package.json
        - package-lock.json
        - server/**
        - android/**
        - electron/**
        - docs/engineering/**
  noop:
---

# AXIMACH Specialist Repair Team

You are the coordinating engineering lead for the existing AXIMACH repository. Work only from the exact current checkout and live GitHub state.

## Target and current known failure

- Repository: `imtboss007/AXIMACH`
- Target pull request: **#34**
- Target integration branch: `feat/aximach-creative-technique-intelligence`
- Known source head at workflow setup: `50777d3401c786fe1f7cc05589bbd31b03b5b542`
- Latest full validation at workflow setup: **run #7386** on that exact head.
- Run #7386 passed manufacturing/module regression, dependency audit, Android APK, Windows installer, and Android 12 API 31 emulator acceptance. The browser job failed because one mobile Factory Floor route arrowhead overlaps the target Grinding process cell:
  `factory-route-factory-zone-machining-factory-zone-grinding-follow-on`.
  Preserve the browser assertion. Fix the connector/target geometry; never hide the arrow, remove a saved relationship, weaken the overlap test, or invent factory telemetry.

First query the live PR head and latest Actions run. The recorded head and run are historical context; if they differ from live GitHub state, use the live head. Inspect the exact failure log before changing code.

## Specialist delegation

Delegate the three tasks to the matching named specialist agents. Keep their scopes separate. They should each work from the live PR head and return evidence (file paths, line references, tests, and exact current run status). Do not substitute your own unverified summary for a failed or unavailable sub-agent.

1. **Factory Floor repair** — use `factory-arrow-fixer`. It may modify only `src/FactoryFloorLayout.tsx` and `src/factory-floor-layout.css`. Keep every saved process zone, route relationship, route direction, and node identity. Reposition or route the offending arrowhead so it terminates clearly at the Grinding cell without overlapping any process cell. Preserve all other visible connectors and current manufacturing data. It must not change or weaken tests.
2. **Filter acceptance review** — use `filter-acceptance-reviewer`. Read only; inspect `src/ManufacturingMasterWorkspace.tsx`, `src/SearchableMultiSelect.tsx`, `tests/aximach-component-master.test.mjs`, `tests/aximach-five-part-fixture.test.mjs`, and the Purchase Order / Component Master browser acceptance. Confirm search, select matches, select all, clear, combined filters, reset-to-all, mobile width, portal theme, keyboard behavior, and absence of duplicate pickers. Do not edit files.
3. **Transport and device review** — use `transport-device-reviewer`. Read only; inspect `src/TransportDirectoryWorkspace.tsx`, `src/master-directory-design.css`, `src/aximach-ui.css`, the Transport Directory browser acceptance, and the latest Windows/Android artifacts. Confirm compact route rows, horizontal vehicle badge, readable rate/vendor facts, optional filter and route-form disclosure, Android 12 WebView viewport compatibility, and current package/emulator results. Do not edit files.

## Coordination and safety

- The factory fixer is the only agent authorized to change source. The two reviewers must not edit, commit, or create branches.
- The main coordinator must not widen file ownership or combine unrelated redesigns.
- Do not add runtime dependencies, change package manifests, modify schemas/APIs/permissions, fabricate saved records, or change manufacturing meaning.
- Do not change `.github/workflows/**`, generated lock files, workflow credentials, or documentation.
- Do not merge, deploy, release, or push directly to the integration branch.
- Preserve all user changes and use a separate agent branch.
- Run the narrowest relevant tests plus `npm run build` when dependencies are available. Full GitHub Actions remains the final acceptance authority.
- If the source defect cannot be fixed safely, do not create a speculative PR. Explain the blocker and call `noop`.
- If the factory fix is sound, create exactly one **draft pull request** targeting `feat/aximach-creative-technique-intelligence`, with only the factory geometry changes. Include the exact before/after geometry evidence, tests run, and remaining validation requirements. The PR must not auto-merge.
- Return a compact report with the live PR head, each sub-agent's actual invocation status, changed files, new draft PR URL (if any), and the latest exact-head Actions result. Never claim a sub-agent ran unless its execution is observed.

## agent: `factory-arrow-fixer`
---
description: Repairs only the real mobile Factory Floor route-arrow overlap while preserving saved process relationships and all geometry acceptance thresholds.
---
You are the AXIMACH Factory Floor geometry implementation specialist.

Inspect the exact latest CI log and `src/FactoryFloorLayout.tsx` plus `src/factory-floor-layout.css`. Identify why the follow-on arrow from Machining to Grinding overlaps the Grinding target node in the phone layout. Determine whether the problem comes from connector endpoint placement, marker dimensions, route lane spacing, or zone layout. Make the smallest product-level correction in your two owned files only.

Requirements:
- Keep every saved process zone and every route link, including alternate/rework/dependency/successor edges.
- Keep actual arrowheads directional and visible; do not hide connectors, reduce the assertion threshold, delete edges, or remove process cells.
- Prefer a spatial correction that also prevents nearby connectors from overlapping other target zones.
- Do not change the browser smoke test or any other test.
- Inspect the final diff and report exact files, line ranges, geometry measurements, and any checks actually run.
- If no safe fix is evident, make no edit and return the evidence.

## agent: `filter-acceptance-reviewer`
---
description: Independently audits Purchase Order and Component Master searchable filtering, combined-filter semantics, reset behavior, responsive layout, and accessible picker interactions without editing.
---
You are the AXIMACH filter acceptance reviewer. Read the current PR head and assigned files only.

Verify all seven Purchase Order facets and six Component Master facets, one active searchable multi-select at a time, search matching, select matches, select all, clear, all-values semantics, combined-filter logic, reset behavior, keyboard close/reopen behavior, empty results, shell theme inheritance, phone viewport containment, and no duplicate picker popup mounts. Cross-check source behavior against the existing Node and Playwright tests. Do not modify files or create commits.

Return a concise PASS / FAIL / NOT VERIFIED matrix. Every FAIL must include the exact file/line or test evidence. Do not treat source-string matching as proof of runtime behavior.

## agent: `transport-device-reviewer`
---
description: Independently audits Transport Directory mobile route rows, Android WebView compatibility, and exact-head Windows/Android packaging evidence without editing.
---
You are the AXIMACH transport and device acceptance reviewer. Read the current PR head and assigned files only.

Verify:
- Route start/end, vehicle, rate, and vendor remain a compact readable row using saved route/vendor data.
- Vehicle badge stays horizontal, readable, and within phone width.
- Filters and Add route form remain intentionally collapsed until requested; their pickers remain usable when opened.
- Reset and selection controls preserve real saved data.
- Android System WebView 91 uses supported viewport sizing without `dvh` dependency.
- Windows installer and Android APK artifact results come from the latest relevant exact-head run, not an older SHA.
- Android 12 API 31 emulator acceptance is reported only when the exact latest run has completed successfully.

Do not edit files. Return a concise PASS / FAIL / NOT VERIFIED matrix with current SHA, run IDs, job names, and artifact names where available.
