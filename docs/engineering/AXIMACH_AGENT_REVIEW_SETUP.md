# AXIMACH — GitHub-native open-source specialist agents

AXIMACH now has a **local, no-secret specialist runtime** as its default agent path. It uses OpenCode CLI with Ollama local inference on a GitHub Actions runner. TinyFish is not used.

## Default execution path — no model API key or Copilot secret

- Workflow: `.github/workflows/aximach-open-source-agent-team.yml`
- Agent definitions: `.opencode/agents/`
- Coding agent: OpenCode CLI **v2.6.7** (open source)
- Local model runtime: Ollama **v0.40.26**
- Model: `qwen3.5:4b` (Apache 2.0)
- Model endpoint: local runner only, `127.0.0.1:11434`; no third-party inference API key is required.
- Trigger: a push changing the local workflow, the specialist definitions, or the AXIMACH activation protocol; the workflow also supports GitHub `workflow_dispatch`.

Three separately invoked specialists run in the isolated agent job:

1. **factory-arrow-fixer** — may edit only `src/FactoryFloorLayout.tsx` and `src/factory-floor-layout.css`.
2. **filter-acceptance-reviewer** — read-only Purchase Order and Component Master review.
3. **transport-device-reviewer** — read-only Transport Directory and Android/WebView review.

The agent job receives only read access and checks out the exact triggering SHA without persisting checkout credentials. It runs the functional suite, app build and Playwright browser smoke tests after the specialists. The local model is stopped before application acceptance tests to release runner memory.

### Controlled write-back

Only after the local agent job and acceptance tests succeed can the separate write-back job run. It:
- rejects a branch that advanced while the agents were working;
- accepts a patch only for the two allowlisted Factory source/style files;
- checks patch size and whitespace, applies it, then commits to the existing feature branch;
- dispatches the full `.github/workflows/build.yml` acceptance workflow, including Windows packaging, Android APK and Android 12 API 31 emulator checks.

The model process never receives the write-enabled token. It cannot push, merge, deploy or change workflows, tests, dependencies, schemas or other product files. No automatic merge is configured. An empty Factory diff is valid and does not force a speculative change.

## Optional Copilot / GitHub Agentic Workflows path

The separate `github/gh-aw` MIT compiler setup remains available:
- Source: `.github/workflows/aximach-specialist-review.md`
- Compiled lock: `.github/workflows/aximach-specialist-review.lock.yml`
- Compiler workflow: `.github/workflows/aximach-agentic-compile.yml`
- Compiler version: `gh-aw v1.4.8`

That Copilot-backed workflow needs the `COPILOT_GITHUB_TOKEN` Actions secret in this personal-owner repository. It is not required for the local OpenCode/Ollama workflow. An attempted Copilot activation was accurately stopped by GitHub because that secret was absent; no Copilot sub-agent was claimed as executed.

## Browser automation

Do not add a second browser automation product. AXIMACH already uses Microsoft Playwright in `tests/aximach-browser-smoke.mjs` and in the full build workflow. Keep browser and screenshot acceptance there.

## Safety and evidence rules

- A workflow compile is not agent execution.
- A queued/running workflow is not a completed agent result.
- A reviewer report is not runtime acceptance.
- Report actual agent job and exact-head tests separately.
- Preserve all saved operations and routes; never delete links or weaken geometric tests to make a build green.
- PR #34 must remain open and draft until the user explicitly authorises a merge. No release or deployment is authorised.
