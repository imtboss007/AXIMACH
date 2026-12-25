# AXIMACH — Hermes multi-agent engineering review

AXIMACH's specialist review runner is now **Hermes Agent** from Nous Research (MIT), using parallel isolated subagents and a local Ollama endpoint. TinyFish and Copilot credentials are not required for this path.

## Active review workflow

- Workflow: `.github/workflows/aximach-hermes-agent-team.yml`
- Protocol: `.hermes/AXIMACH_REVIEW_PROTOCOL.md`
- Orchestrator: Hermes Agent **v1.1.1**, pinned from the upstream release tag.
- Local model runtime: Ollama **v0.40.26**.
- Model: `qwen3.5:4b`, served only at `127.0.0.1:11434`.
- Context: **65,536 tokens**, the minimum required by Hermes for tool-using agents.
- Delegation: one parent call launches **10 independent specialist reviewers** concurrently. Each child receives a fresh context and returns only a compact evidence summary.

The ten review roles cover Factory graph geometry, connector routing, Purchase Order filters, Component Master filters, searchable multi-select semantics, Transport filter correctness, Transport mobile layout, Follow-up people accessibility, Android WebView compatibility, and manufacturing data/release integrity.

## Permission boundary

This Hermes run is a read-only review team. The checkout is made read-only before agents start. They cannot modify product code, tests, workflow files, dependencies, saved manufacturing data, Git history or releases. The team returns a structured review artifact with exact file/line evidence and PASS / FAIL / NOT VERIFIED classifications.

The source repository is read-only during review; actual Windows, APK, Android 12 emulator and browser acceptance remain the responsibility of `.github/workflows/build.yml` on the exact current commit. The agent report cannot substitute for those runtime results.

## Prior runner result and correction

The earlier three-role OpenCode attempt installed and started the local model but each role failed after reading large source files because the configured context was only 32K. It produced no valid specialist findings and made no source changes. The Hermes replacement sets the required 64K context and bounds the file ranges read by every child. It is not reported as completed until the actual Actions job and ten child summaries are present.

## Optional Copilot / GitHub Agentic Workflows path

The separate MIT `github/gh-aw` compiler and Copilot-backed workflow remain in the repository as an optional manual path. That path requires `COPILOT_GITHUB_TOKEN`, which has not been configured. It is not needed by Hermes.

## Release safety

PR #34 stays open, draft and unmerged. No release, deployment or merge is authorised. A completed source review is not a release certificate; the latest exact-head CI must still pass.
