# AI Interface Capability Report

## Current state

AXIMACH contains AI Insights and command-centre UI surfaces. package.json does not include CopilotKit, A2UI or Vercel AI SDK. This audit does not establish a production model endpoint, streaming backend or multi-agent runtime.

## Safe architecture

- Render only a fixed allowlist of native AXIMACH components.
- Validate structured payloads with Zod at boundaries.
- Bind read views to authorised saved records.
- Expose agent/tool activity, evidence, progress and errors.
- Require action preview and explicit user approval for consequential writes.
- Record action receipts.
- Never execute model-generated JavaScript, JSX, HTML or arbitrary component names.

## Status

A2UI, AG-UI, CopilotKit, Vercel AI SDK, LangGraph and OpenHands remain candidates pending authenticated server integration, threat modelling and source/license compatibility review.
