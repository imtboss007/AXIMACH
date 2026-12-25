# AXIMACH — GitHub-native specialist agents

AXIMACH uses GitHub Agentic Workflows (`github/gh-aw`, MIT) for specialist code work. TinyFish is not part of this workflow.

## What is installed

- Source workflow: `.github/workflows/aximach-specialist-review.md`
- Compiled GitHub Actions workflow: `.github/workflows/aximach-specialist-review.lock.yml`
- Pinned compiler: `github/gh-aw v1.4.8`
- Compiler workflow: `.github/workflows/aximach-agentic-compile.yml`
- Browser automation: existing `microsoft/playwright` package and AXIMACH browser smoke test

The source contains three isolated specialist roles:
1. Factory Floor geometry fixer — only `src/FactoryFloorLayout.tsx` and `src/factory-floor-layout.css` may be changed.
2. Filter acceptance reviewer — read-only review of Purchase Orders and Component Master.
3. Transport/device reviewer — read-only review of Transport Directory and Windows/Android evidence.

The factory agent must fix the actual mobile Machining-to-Grinding arrowhead overlap. It must not remove the saved route edge, hide the arrow, or weaken the geometry assertion. The two reviewers are read-only.

## One-time credential setup

The workflow uses Copilot inference with PAT-based authentication. Before the specialist workflow is triggered, add a repository Actions secret:

- Secret name: `COPILOT_GITHUB_TOKEN`
- Token type: fine-grained GitHub personal access token
- Required permission: Copilot Requests (read)
- Scope: only the AXIMACH repository where possible

Add it using GitHub:
**AXIMACH → Settings → Secrets and variables → Actions → New repository secret**.

Never paste the token in a chat, issue, PR comment, workflow file, or commit. The open-source GH-AW runner is MIT-licensed; model inference is separate and subject to the Copilot account's entitlement/usage.

## Activation

The specialist workflow has a deliberately separate push trigger on:

`docs/engineering/AXIMACH_AGENT_REVIEW_PROTOCOL.md`

That activation marker is intentionally not committed yet. Once the secret above is saved, tell the maintainer to create/push that marker on `feat/aximach-creative-technique-intelligence`; this triggers the compiled workflow. The marker should contain only:

```md
# AXIMACH specialist review activation

Run the compiled AXIMACH specialist repair team against the live PR #34 head. Verify the Factory Floor mobile arrowhead overlap first, then complete the read-only filter and transport/device reviews. Preserve the workflow's file ownership and no-merge/no-deploy rules.
```

After activation, verify the run has a real `agent` job and review the run logs for three actual specialist invocations. A successful compile is not proof that agents executed. Any code change must be delivered as a separate draft PR targeting the existing feature branch; it must not auto-merge.

## Browser testing

Do not add a second browser automation product. AXIMACH already uses Playwright in `tests/aximach-browser-smoke.mjs` and its GitHub Actions workflow. Keep browser testing and visual evidence there.
