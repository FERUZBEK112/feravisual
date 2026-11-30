# FeraVisual · by fera

Interactive neon 3D geometry controlled by hand gestures. Based on the original FeraVisual HTML supplied by the owner, preserving its seven shapes, colours, mirrored monochrome camera, hand skeleton and gesture smoothing.

## Features

- 1–5 fingers: tetrahedron, cube, pyramid, octahedron and icosahedron.
- Two open hands: a prism that scales with the distance between the palms.
- Fist: sphere.
- UZ / RU / EN interface with saved language preference.
- Camera-free mode: shape buttons, keys 1–7 and pointer/touch dragging.
- Auto, low and high graphics settings; auto reduces rendering cost after sustained low frame rates.
- PNG snapshots, fullscreen where supported, in-app instructions.
- Camera permission/error recovery, cancellable startup, stream cleanup and GPU-to-CPU tracking fallback.
- Camera stops when its tab is hidden or the experience is closed.

## Privacy

Camera frames and hand landmarks stay inside the browser. No account, analytics, upload endpoint, microphone or external runtime CDN is used. A snapshot is downloaded to the visitor's device only when they press Snapshot. Language and graphics preferences use localStorage when available.

Three.js, MediaPipe JavaScript/WASM and the hand model are served from this app's own origin. The build downloads the fixed model version from Google and verifies its SHA-256 before including it. Library versions are pinned in package-lock.json.

## Local development

Node.js 22 or newer:

```sh
npm ci
npm run build
npm run check
npm test
npm start
```

Open http://localhost:8080. A remote visitor must use HTTPS for camera access. `PORT` overrides the default 8080. Rebuild after changing files in `public/`.

## Railway

Connect this repository's `main` branch. The Dockerfile installs the exact dependencies and builds all browser assets. The final image contains only Node.js, the server and built assets; it runs as a non-root user. Railway provides HTTPS, injects `PORT`, and checks `/healthz`. No API keys or database are required. Pushes to the connected branch deploy updates.

## Compatibility

A modern browser with WebGL, WebAssembly, ES modules and import maps is required. Camera mode additionally needs a working camera and permission. Actual tracking accuracy depends on lighting, camera framing and hardware; keep the full hand in view. Browser restrictions and hardware can prevent fullscreen or camera access. Camera-free mode is available when no camera is present.

## Verification

`npm test` checks health, asset availability and MIME types, cache revalidation, invalid requests, path traversal, gesture voting, tracking loss, two-hand classification, angle calculation and position smoothing. All 10 checks passed before publication. Browser checks confirmed the start screen, UZ/RU/EN switching and the unsupported-WebGL error path. The test browser had WebGL disabled, so live 3D rendering, snapshots and real-camera tracking remain unverified on physical devices.

Third-party code retains its original licences: Three.js (MIT), MediaPipe Tasks Vision (Apache-2.0). The hand model is distributed by Google MediaPipe. FeraVisual branding and original interface: fera.
