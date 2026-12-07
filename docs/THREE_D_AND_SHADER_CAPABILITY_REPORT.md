# 3D and Shader Capability Report

## Verified source foundation

- `src/AXIMACHWebGLSphere.tsx`: custom WebGL canvas with GLSL vertex/fragment shaders, lighting, latitude/longitude grid and drag-driven surface rotation.
- `src/ProcessUniverse3D.tsx`: manufacturing-universe 3D layout and interaction.
- `src/ProcessUniverseWebGLCore.tsx`, `src/ProcessScene3D.tsx`, `src/WebGLProcessUniverse3D.tsx`: existing WebGL/scene code.
- React Three Fiber and Drei are not present in package.json.

## Decision

Keep the existing WebGL renderer. Do not add a second 3D framework unless a specific model-loading, scene-authoring or rendering gap is demonstrated.

## Not verified / not implemented

WebGPU, WebXR, glTF product viewing, advanced post-processing and GPU particle systems are not claimed. GPU compatibility, frame time, context-loss recovery and low-memory behavior require dedicated tests.
