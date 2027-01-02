# Supplied Reference Images — AXIMACH Implementation Decisions

**Date:** 18 December 2026  
**Project:** AXIMACH  
**Scope:** The five non-graph references supplied with the mobile Factory Process Graph report.

This is a capability/adoption decision, not a claim that the tools were installed or executed. AXIMACH's product repository remains the source of truth. Developer tools stay outside production dependencies.

## Decision summary

| Reference | Capability | Current decision | Production dependency? |
|---|---|---|---|
| Orca | Fleet of parallel CLI coding agents | Optional developer-workstation candidate; compare with the existing AXIMACH agent workflow and isolated worktrees before selection | No |
| Strata | Local inference across consumer GPU/CPU hardware | Optional local-model runtime candidate; benchmark on the actual development machine | No |
| Awesome Design.md | Design-system reference documents for coding agents | Applied by creating the AXIMACH-owned root \`DESIGN.md\` and wiring it into \`AGENTS.md\` | No |
| OpenUI | Open standard/tooling for generative UI | Research candidate for a future constrained AI-interface experiment; not integrated yet | No |
| Magnitude | Local inference using GPU, RAM and SSD | Optional local-model runtime candidate; compare against Strata and benchmark one, not both | No |

## 1. Orca — parallel coding-agent fleet

- Upstream: https://github.com/stablyai/orca
- Upstream describes a desktop/mobile/VPS environment for running a fleet of CLI coding agents and lists compatibility with multiple coding-agent CLIs.
- Repository licence reported by its upstream repository: MIT.
- AXIMACH fit: developer-side orchestration, separate agent sessions, task coordination and worktree-based parallelism.
- Decision: **OPTIONAL / NOT LAUNCHED IN THIS EXECUTION**.
- Reason: the current ChatGPT-connected environment exposes GitHub repository and PR operations, but no Orca desktop/VPS terminal, CLI agent processes or isolated local worktrees. No independent coding-agent sessions were launched, and none are claimed. AXIMACH already has a restricted Ruflo wrapper and a documented agent-safety boundary; compare those controls before choosing another orchestrator.
- Adoption gate: on the actual development workstation, verify supported CLI agents, worktree isolation, file ownership, session cleanup, secrets handling, licence, update model and human approval. Keep it out of AXIMACH's runtime bundle.

## 2. Strata — local model inference

- Upstream: https://github.com/Niko1221/Strata
- Upstream describes local chat/coding/image workflows and a cross-vendor inference engine for consumer hardware.
- Repository licence reported by its upstream repository: MIT. Individual models and bundled components may have separate terms; review them independently.
- AXIMACH fit: optional local model backend for a developer coding agent or a future private AI workflow.
- Decision: **OPTIONAL / HARDWARE TEST REQUIRED**.
- Reason: inference performance and model fit depend on the actual GPU, VRAM, system RAM, CPU, operating system and storage. Those facts are not established by the repository inspection, and this environment cannot install or benchmark Strata on the user's development computer.
- Adoption gate: inventory the target PC, choose one suitable model, measure load time, prompt throughput, coding-task quality, peak RAM/VRAM and idle-resource release. Do not bundle Strata with AXIMACH.

## 3. Awesome Design.md — agent-readable design-system references

- Upstream: https://github.com/VoltAgent/awesome-design-md
- The project describes a collection of plain-text \`DESIGN.md\` analyses that separate visual guidance from agent build instructions. Its collection is MIT-licensed; individual files remain descriptions of third-party design systems and do not transfer ownership of the referenced brands.
- AXIMACH inventory: already included as entry 36 in \`docs/audits/111-entry-inventory-part-01.csv\`; it is not a new inventory entry.
- Decision: **APPLIED AS A PROJECT-SPECIFIC DESIGN SPECIFICATION**.
- Implemented here:
  - Root \`DESIGN.md\` defines AXIMACH's own industrial/technical visual language, token usage, graph rules, component behaviour, motion, responsive design and visual acceptance.
  - \`AGENTS.md\` tells visual/design work to read \`DESIGN.md\`.
- No external brand's \`DESIGN.md\`, CSS, assets or tokens were copied into AXIMACH.

## 4. OpenUI — generative user interfaces

- Upstream: https://github.com/thesysdev/openui
- Upstream describes an open standard for Generative UI and provides renderer/SDK tooling. Its public repository reports an MIT licence; check package-level notices and dependencies before any adoption.
- AXIMACH fit: a possible future way to render interactive, structured AI responses such as manufacturing summaries, route explanations and validated data views.
- Decision: **DEFERRED / SECURITY AND BACKEND GATES NOT MET**.
- Reason: AXIMACH's existing fast-track decision already prefers evaluation of A2UI with CopilotKit for a constrained AI presentation route. OpenUI is an alternative to compare, not an automatic additional framework. The current product documentation still lists server-side per-user/tenant authorization as unfinished. Do not add a model-rendered UI layer that can bypass authentication, authorization or the current record model.
- Adoption gate:
  1. Compare OpenUI against the existing A2UI/CopilotKit path for React 19 compatibility, streaming, renderer maturity, component allowlisting and bundle cost.
  2. Require authenticated backend/model routing and server-side tenant/role authorization.
  3. Render only an explicit allowlist of native AXIMACH components with Zod-validated structured data.
  4. Treat model output as untrusted; never execute arbitrary JSX, HTML, CSS, scripts or tool calls.
  5. Require preview and explicit approval for writes, plus provenance and audit records.

## 5. Magnitude — local model inference

- Upstream: https://github.com/magnitudedev/magnitude
- Upstream describes an open-source inference engine that uses GPU, RAM and SSD resources to run local models across common consumer hardware and coding-agent connections.
- Repository licence reported by its upstream repository: Apache-2.0.
- AXIMACH fit: the same developer/local-inference category as Strata.
- Decision: **OPTIONAL / BENCHMARK ALTERNATIVE; NOT INSTALLED**.
- Reason: Magnitude and Strata overlap substantially. Installing both before measuring the actual target PC would create duplicate local-model runtimes and additional maintenance. Their hardware/backend performance should be compared on one representative coding task and one representative AXIMACH analysis task.
- Adoption gate: test supported hardware, model families, OpenAI-compatible API behaviour, Windows packaging, resource isolation, model licences, update mechanism, data locality and performance. Select at most one local inference runtime for a given development workstation unless a measured second-engine use case exists.

## Cross-reference and implementation status

- The existing 111-entry inventory is preserved; Awesome Design.md remains its existing entry.
- Four additional image-referenced projects (Orca, Strata, OpenUI and Magnitude) are recorded here as a separate screenshot-derived set. The 111-entry count is not silently changed.
- A project-owned \`DESIGN.md\` is now the operational design reference.
- No production dependency was added for Orca, Strata, OpenUI or Magnitude.
- No local model was downloaded or run.
- No actual multi-agent fleet was launched in this ChatGPT/GitHub-only execution environment.
- OpenUI was not integrated into AXIMACH's AI workspace.
- Local hardware, inference speed and memory fit remain unverified.

## Source links

- Orca: https://github.com/stablyai/orca
- Strata: https://github.com/Niko1221/Strata
- Awesome Design.md: https://github.com/VoltAgent/awesome-design-md
- OpenUI: https://github.com/thesysdev/openui
- Magnitude: https://github.com/magnitudedev/magnitude
