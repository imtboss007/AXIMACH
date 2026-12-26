# Spec Kit in AXIMACH

This directory adopts the shared, template-based Spec-Driven Development structure from [github/spec-kit](https://github.com/github/spec-kit).

## What is included

- `memory/constitution.md`: AXIMACH project guardrails. It is explicitly marked proposed and is not represented as owner-ratified.
- `templates/`: the official Spec Kit constitution, feature specification, implementation plan, task-list and checklist templates, copied from the upstream `github/spec-kit` repository.
- `LICENSE-spec-kit.txt`: the upstream Spec Kit MIT licence text required for the copied template files.
- `../specs/`: AXIMACH's spec-of-specs roadmap and bounded feature packages.

## How this repository is using Spec Kit

Large AXIMACH creative-engineering scope is split into independently testable workstreams. Each workstream has a `spec.md`, `plan.md` and `tasks.md`; work is delivered in task-sized batches and reconciled against the specification before it is called complete.

The feature packages are authored and maintained in this repository. The current active slice is `specs/001-dashboard-ux-system/`, which maps to the existing open AXIMACH dashboard PR.

## CLI and agent integration status

The official templates have been added, but the Specify CLI and an agent-specific command integration have **not** been run or claimed as installed from this remote GitHub editing session. Spec Kit's own existing-project guide recommends running `specify init --here --force --integration <key>` from a checked-out repository, then reviewing the generated diff. Choose the integration for the coding agent actually used; do not assume GitHub Copilot just because this is a GitHub repository.

Official references:
- [Existing-project adoption](https://github.com/github/spec-kit/blob/main/docs/how-to/existing-projects.md)
- [Quickstart](https://github.com/github/spec-kit/blob/main/docs/quickstart.md)
- [GitHub Copilot integration](https://github.com/github/spec-kit/blob/main/docs/integrations/copilot.md)

The machine-local active-feature pointer `.specify/feature.json` is intentionally ignored, matching current Spec Kit behavior. Set `SPECIFY_FEATURE_DIRECTORY=specs/001-dashboard-ux-system` when invoking compatible scripts if no active pointer has been persisted locally.

## Source and licence

Spec Kit is sourced from [github/spec-kit](https://github.com/github/spec-kit). Its upstream repository is MIT-licensed. The copied template contents retain their upstream attribution and should be refreshed from upstream as part of a future Spec Kit upgrade.
