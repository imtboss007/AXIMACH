# AXIMACH V8 — Full omissions and line-item audit

**Governing source:** User-supplied *Universal GitHub-First Product Intelligence, Creative Design & Engineering Master Prompt — V8*, 4,722 source lines.  
**Target:** `imtboss007/AXIMACH` only.  
**Audited branch head:** `2f63d962a45d5e6973555af15a50d3262ea995c0` on `feat/aximach-creative-technique-intelligence`.  
**Pull request:** [#34](https://github.com/imtboss007/AXIMACH/pull/34) — open, draft, not merged.  
**Audit type:** Initial line-item coverage inventory. It does **not** certify implementation or completion.

## 1. Why this audit exists

The previous `MASTER_REQUIREMENT_REGISTER.md` had 66 section/work-item rows and explicitly admitted that leaf-level coverage remained open. It was not enough to prove that every instruction in the 4,722-line prompt had been examined. This audit preserves the prompt's individual headings, numbered items, bullets, prose blocks, tables and code fences with their original line positions.

The attached CSV is the line-level source of truth for this pass. It preserves original wording; the status is a first-pass, evidence-aware triage, **not a claim that a line has been implemented or tested**. Where a section contains existing functionality, the status remains partial until every applicable item is tied to source files and test evidence.

## 2. Prompt size and extracted coverage units

| Measure | Count |
|---|---:|
| Original source lines | 4,722 |
| Markdown headings | 196 |
| Numbered list items | 503 |
| Bullet list items | 2049 |
| Prose blocks | 773 |
| Table rows | 18 |
| Code fences | 0 |
| **Total indexed blocks** | **3539** |

Numbered and bullet entries are preserved individually. These counts are prompt blocks, not unique feature counts.

## 3. Confirmed high-impact omissions

### A. Source intelligence — Section 4 and appended source lists

- The original A–K register contains 157 entries. Existing source-status evidence reports **36 VERIFIED, 28 REPO_FOUND_ONLY, 3 NOT_VERIFIED_OFFICIAL, 2 NOT_FOUND, 7 DUPLICATE CAPABILITY and 81 NOT_INVESTIGATED**.
- The five appended UI libraries — Spell UI, Craftwork, 8bitcn, Planes and Park UI — were not individually compared against AXIMACH's current components, free/paid boundaries, licences, dependencies and actual React/CSS compatibility.
- The appended API/MCP, research, AI framework, memory, model/inference, document, automation, analytics and developer-tool links were not individually verified.
- Earlier inventories (111 entries, 157 A–K entries, 521 master-spec records, 984 UI/UX Pro Max records and 441 recovered component/effect names) are different source sets. Their counts must not be conflated. The 2,103/2,105 total is a mixed-record inventory count, **not** a count of unique techniques or implemented features.

### B. Creative effects and motion — Sections 6–21 and appended Section 26

- The named visual principles, usability laws, motion techniques, background types, geometric surfaces, colour models, VFX, shaders, particle systems, transitions and interactive experiences have not all been individually audited.
- The appended Canvas UI addendum lists **20 named effects**. No complete per-effect source, renderer, licence, performance, mobile, accessibility, reduced-motion and implementation decision matrix was produced.
- The high-craft transition addendum lists **10 named transitions**. These were not individually checked for current implementations, missing behaviour, interruption, keyboard/touch access and state consistency.
- The six website effects and ten advanced interactive experiences in the earlier sections are optional patterns; their absence from production is not automatically a defect. Each still needs a recorded suitability and source decision.

### C. Component intelligence — appended Section 27

- Spell UI, Craftwork, 8bitcn, Planes and Park UI were not individually investigated.
- No substantiated cross-library component comparison, exact asset/component licensing review or component-by-component adoption record exists for this appendix.
- Existing Magic UI, Smooth UI, Cult UI and Aceternity UI entries must remain deduplicated against the earlier source list; they must not be counted twice.

### D. Autonomous agents — appended Section 28

- **Actual independent coding-agent processes launched: 0.**
- OpenHands, OpenCode, Goose, Aider, Cline, Roo Code, Continue, mini-SWE-agent, SWE-agent and the named orchestrators/frameworks were not all individually verified for current installation, model backend, licence, compatibility and cost.
- The available environment check found no usable independent coding-agent runtime/worktree orchestrator. GitHub Actions jobs and this assistant's parallel tool calls are not equivalent to independent coding agents.
- No specialist agent swarm, separate worktrees, independent review agent or agent communication ledger was actually run. This is **BLOCKED**, not completed.

### E. Product-quality and CI evidence

- AXIMACH already has substantial foundations: React/TypeScript/Vite, Electron and Capacitor builds, a 22-module navigation catalogue, Theme Studio, 25 visual-style IDs, Experience Lab/VFX registry, custom WebGL, ECharts, XYFlow, Motion and Playwright.
- Existing foundations do not prove every prompt capability is fully implemented.
- The Dashboard work made several source changes, but six consecutive intermediate runs (7142–7147) were cancelled after repeated pushes. This was poor change batching and is an execution-control failure.
- Latest inspected run #7148 on `2f63d962a45d5e6973555af15a50d3262ea995c0`: manufacturing/module regression **passed**; Windows installer job **passed**; Android APK job **passed**; Android 12 emulator acceptance **passed**; overall web/browser job **failed** at the Factory Layout process-cell click.
- The browser log says the root `svg.ax-factory-map-svg` intercepted the click intended for `g.ax-factory-cell`. Therefore Dashboard/Factory Layout browser acceptance is still open. The EXE packaging success is not a full application acceptance pass.

## 4. Scope classification — do not confuse omission with mandatory implementation

- `NOT INVESTIGATED` means evidence has not been gathered. It does not automatically mean a feature should be installed.
- `PARTIALLY IMPLEMENTED` means relevant foundations exist but the exact prompt items have not been closed individually.
- `BLOCKED` means the current environment lacks a real execution capability, such as an independent agent runtime.
- `NOT SUITABLE` means the content applies to a different product or is outside AXIMACH's current engineering scope.
- The 52-platform SaaS launch/backlink list is conditional go-to-market research, not an AXIMACH runtime dependency. Revisit only when an authorised launch campaign is in scope.
- Section 36 explicitly targets AXIVESTRA continuity and must not be executed against AXIMACH.

## 5. Initial status distribution

| Initial triage status | Indexed blocks |
| PARTIALLY IMPLEMENTED / INDIVIDUAL EVIDENCE OPEN | 173 |
| PARTIALLY IMPLEMENTED | 460 |
| SOURCE AUDIT PARTIAL | 208 |
| PARTIALLY IMPLEMENTED / LEAF AUDIT OPEN | 1244 |
| CONDITIONAL / NOT SUITABLE FOR CURRENT ENGINEERING SCOPE | 91 |
| NOT SUITABLE | 26 |
| PARTIALLY IMPLEMENTED / ACCEPTANCE DEFECT OPEN | 121 |
| NOT INVESTIGATED | 576 |
| BLOCKED / NOT INVESTIGATED | 640 |

These are triage counts, not implementation counts or completion rates.

## 6. Corrected execution order

1. **Dashboard acceptance defect:** fix the SVG hit-target issue and complete rendered desktop/compact viewport inspection before calling the Dashboard done.
2. **Section 4/source audit:** resolve the 105 outstanding source rows, then audit the appended source lists and five added UI collections. Record canonical URL, revision, licence, maintenance, capability, compatibility, cost, adoption decision and evidence.
3. **Creative/motion audit:** assess the named effects and transitions individually; compare with existing AXIMACH features; select only product-appropriate options; implement only selected gaps.
4. **Component/design audit:** compare the five appended libraries against the actual installed design system and existing component code. Do not install paid or incompatible components.
5. **Agent feasibility:** investigate candidate agents/orchestrators and model requirements. If the environment still cannot run separate agents, leave this explicitly BLOCKED; do not simulate agents.
6. **Workstreams and nonvisual requirements:** complete data/AI interfaces, responsive device coverage, performance, accessibility, security/licensing, Spec Kit and documentation requirements.
7. **Independent omission review:** check prompt-to-source-to-code-to-test traceability and update each line item with exact evidence.
8. **Final acceptance:** run the relevant Actions once after batching changes; inspect rendered screenshots and artifacts; report exact passed/failed jobs and blockers.

## 7. Change-control

- Keep PR #34 open/draft/unmerged; no release or deployment.
- Preserve existing data, schemas, route relationships, modules and working navigation.
- Do not bulk-install every named library or effect.
- Do not mark a feature implemented because a source or preview exists.
- Do not mark a test passed because a commit exists.
- The line-item CSV must be updated with evidence as work closes. No section may be silently marked complete.

## 8. Line-level register

See [V8_LINE_ITEM_COVERAGE.csv](V8_LINE_ITEM_COVERAGE.csv). It contains 3539 prompt blocks and preserves each block's original start/end line and heading path.

## 9. Follow-up evidence collected on 17 Dec 2026

- The 20 named Canvas UI effects were source-checked in the official repository. All 20 matching component directories have Vanilla and WebGPU source files. This is source existence only; none was integrated. See [V8 added-source decisions](../design-intelligence/V8_ADDED_SOURCE_DECISIONS.md).
- Five added UI collections, ten transitions, and candidate agent/orchestrator repositories received initial per-item decisions. No new dependency or paid service was added.
- Original source CSV: 24 previously unresolved/duplicate URL rows were reclassified using current repository metadata. Current unresolved row count: 81; exact remaining records are listed in the added-source report.
- Workflow #7149 on `51433285`: manufacturing regression, Windows installer, APK and Android 12 emulator passed; browser smoke failed at the selectable Factory Layout cell hit target. This is still an open defect until a later run passes.


## 8.2 Factory Layout hit-target acceptance correction

Run #7150 showed that the SVG root was no longer the intercepting element; the browser reported the surrounding `.ax-factory-map-frame` because the SVG group had no dedicated final hit surface. The process-cell component now draws a transparent full-card rectangle as the final child, with explicit SVG `pointer-events:all`, while the SVG root remains `auto`. Browser smoke clicks that exact rectangle and verifies `document.elementFromPoint` returns it at its centre before checking the parent cell's selected state. This keeps normal pointer dispatch and bubbling; it does not use Playwright's forced-click option.
