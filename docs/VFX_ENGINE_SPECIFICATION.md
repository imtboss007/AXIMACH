# VFX Engine Specification

## Existing state

AXIMACH retains its custom WebGL sphere, WebGL process-universe rendering, CSS 3D surfaces and Motion interactions. The new style registry adds surface-treatment metadata and shared visual tokens; it does not execute user-supplied effects or shaders.

## Planned capability gates

Future particle, shader and cinematic effects must be opt-in, device-capability aware, low-power aware, reduced-motion aware and isolated from critical manufacturing workspaces. They must clean up GPU resources and handle WebGL context loss.

## Not yet implemented

Particle systems, flow fields, reaction-diffusion, liquid distortion, bloom/lens effects, volumetric lighting, audio-reactive scenes and a central VFX registry are not claimed as implemented or benchmarked.
