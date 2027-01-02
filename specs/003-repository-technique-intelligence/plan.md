# Implementation Plan: AXIMACH Repository and Technique Intelligence

**Branch**: `feat/aximach-technique-intelligence` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

## Summary

Maintain the existing 2,103-record mixed searchable inventory and the 441-name recovered GitHub catalogue while extending source verification into a reproducible, evidence-based decision process. Select capabilities by manufacturing workflow, licence, maintenance, compatibility and performance. Connect implementation choices to real AXIMACH files and tests.

## Technical Context

- **Language/Version**: Existing Node.js and JavaScript tooling.
- **Primary Dependencies**: Existing design-intelligence CLI and CSV/Markdown data; no new search or database service required.
- **Storage**: Versioned CSV, Markdown and source files.
- **Testing**: `npm run test:design-intelligence`; deterministic summary/search commands.
- **Target Platform**: Development repository and CI.
- **Project Type**: Repository intelligence/data tooling.
- **Performance Goals**: Deterministic local searches and bounded catalogue parsing.
- **Constraints**: Provenance and count integrity; source/licence claims must be supported by inspected evidence.
- **Scale/Scope**: All sources in the user-supplied master prompt and all catalogues already present.

## Constitution Check

Pass with conditions: source evidence is traceable; licence review is mandatory before reuse; paid services remain blocked absent approval; overlapping catalogue sets remain separate.

## Project Structure

- `data/design-intelligence/`
- `scripts/aximach-design-intelligence.mjs`
- `docs/MASTER_SOURCE_REGISTER.md`
- `docs/REPOSITORY_VERIFICATION_REPORT.md`
- `docs/design-intelligence/SOURCE_REPOSITORY_AUDIT.md`
- `docs/CREATIVE_TECHNIQUE_INTELLIGENCE_AND_IMPLEMENTATION_REGISTER.md`
- `THIRD_PARTY_NOTICES.md`

## Phases

1. Validate the four source sets and record counts.
2. Resolve canonical source URLs and inspect README, tree, licence, releases and actual implementation.
3. Rank capabilities by workflow suitability, compatibility and duplication against AXIMACH.
4. Record implementation/defer/reject decisions with exact file and test references.
5. Implement only approved slices under their own feature specifications.
