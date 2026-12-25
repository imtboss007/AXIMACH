# AXIMACH Hermes specialist review protocol

Run a single Hermes orchestration session on the exact checked-out AXIMACH PR #34 head.

## Execution model
- Hermes Agent v1.1.1, installed from the pinned upstream release tag.
- Local Ollama endpoint only; qwen3.5:4b with a verified 65,536-token context window.
- One parent Hermes agent delegates ten independent, read-only specialist tasks in one batch.
- Each child reads only bounded file ranges and returns a concise evidence-based JSON summary.
- The source checkout is mounted read-only during the audit. No reviewer can commit, change product files, edit tests, create branches, or deploy.

## Ten review roles
1. Factory Floor all-cell graph positions, saved links and arrowhead clearance.
2. Factory connector path geometry, physical ports and semantic direction.
3. Purchase Order facets, searchable matching, combined selections and reset-to-all.
4. Component Master facets, active-field selection, empty and selected states.
5. Searchable multi-select result cap, select-matches, select-all and clear semantics.
6. Transport Directory From/To memo dependencies and saved-route correctness.
7. Transport mobile rows, vehicle/rate/vendor visibility and filter disclosure.
8. Follow-up people mobile launcher, accessible name, touch-target and panel bounds.
9. Android 12 / WebView 91 compatibility and phone/landscape behavior.
10. Manufacturing record preservation, dependency posture and CI acceptance coverage.

## Evidence contract
- Every finding includes file path and line range.
- Static inspection must be labelled source-level, not runtime acceptance.
- Only GitHub Actions on the exact current SHA can prove build, browser, Windows, APK and Android emulator acceptance.
- Do not infer a passing result from an older run.
- If a check cannot be proved, return NOT VERIFIED.
