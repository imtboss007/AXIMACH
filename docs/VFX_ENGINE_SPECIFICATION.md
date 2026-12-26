# VFX Engine Specification

## Existing state

AXIMACH retains its custom WebGL sphere, WebGL process-universe rendering, CSS 3D surfaces and Motion interactions. A central VFX registry is now mounted through the root experience runtime. The active CSS-only entries are precision focus halo, selected route-relationship emphasis, an optional hero-surface light sweep, workspace-surface hover depth and operational-status outline emphasis.

The registry separates active effects from planned entries. Theme Studio provides Off, Subtle and Showcase modes. Runtime gates suppress VFX when reduced motion is active, the device is classified low-power/data-saver, or the document is hidden. WebGL-dependent effects additionally require WebGL2. The registry does not execute user-supplied effects or shaders.

## Planned capability gates

Future particle, shader and cinematic effects must be opt-in, device-capability aware, low-power aware, reduced-motion aware and isolated from critical manufacturing workspaces. They must clean up GPU resources and handle WebGL context loss.

## Not yet implemented

Particle systems, flow fields, reaction-diffusion, liquid distortion, bloom/lens effects, volumetric shader lighting and audio-reactive scenes remain planned registry descriptors or future work; they have no active renderer and are not executed. No GPU-heavy effect has been benchmarked or enabled.


The two workspace effects are low-cost, opt-in CSS entries gated by the existing ambient VFX preference and runtime reduced-motion/low-power/visibility checks. The hover treatment is restricted to hover-capable fine pointers. No new shader, particle or audio renderer has been added. The two additions are on the feature branch and still require CI and device visual acceptance.

## 11 Dec 2026 — VFX source audit and implementation boundary

The original source index includes cinematic, particle/generative, transition, motion-typography, interactive 3D/spatial and audio-reactive families. The imported source catalogues and Huashu references are searchable/reviewable; this does not mean every listed effect is implemented.

HyperFrames was verified as an Apache-2.0 HTML/video composition tool and remains an optional product-storytelling/video-output candidate, not a default dashboard runtime. VoiceStudio was verified as AGPL-3.0 and is a separate voice-production application; no code is transplanted.

No particle system, shader pack, liquid distortion or cinematic effect has been added to the critical manufacturing dashboard. The existing VFX capability registry and device/reduced-motion gates remain in force. New effect implementations must be opt-in, capability-aware, cleanup-safe and isolated from data-entry/inspection screens.
