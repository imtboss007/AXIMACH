# VFX Engine Specification

## Existing state

AXIMACH retains its custom WebGL sphere, WebGL process-universe rendering, CSS 3D surfaces and Motion interactions. A central VFX registry is now mounted through the root experience runtime. The active CSS-only entries are precision focus halo, selected route-relationship emphasis and an optional hero-surface light sweep.

The registry separates active effects from planned entries. Theme Studio provides Off, Subtle and Showcase modes. Runtime gates suppress VFX when reduced motion is active, the device is classified low-power/data-saver, or the document is hidden. WebGL-dependent effects additionally require WebGL2. The registry does not execute user-supplied effects or shaders.

## Planned capability gates

Future particle, shader and cinematic effects must be opt-in, device-capability aware, low-power aware, reduced-motion aware and isolated from critical manufacturing workspaces. They must clean up GPU resources and handle WebGL context loss.

## Not yet implemented

Particle systems, flow fields, reaction-diffusion, liquid distortion, bloom/lens effects, volumetric shader lighting and audio-reactive scenes remain planned registry descriptors or future work; they have no active renderer and are not executed. No GPU-heavy effect has been benchmarked or enabled.
