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

## 11 Dec 2026 — ThreeUI and 3D-library review

ThreeUI Community was verified as an MIT React package with 50 community parent components, 111 routes and 141 free variant records. Its package peer dependency requires Three.js (>=0.149 <1); AXIMACH's current package manifest does not contain Three.js, React Three Fiber or Drei. The existing project already has custom WebGL sphere/process-universe rendering. Therefore, ThreeUI is a reference/candidate for a future specific 3D product-viewer gap, not installed in this pass.

The master source requirements list WebGPU, WebXR, glTF product viewers, particle shaders and related capabilities as options to evaluate. They are not claimed as implemented. Use actual approved model geometry and keep machine telemetry/positions grounded; never invent factory data to make 3D scenes look populated.
