# FeraVisual Studio 2.0 · by fera

An interactive visual studio controlled by hand gestures, mouse or touch. Version 2.0 expands the owner's original seven shapes into 19 animated scenes, while preserving the mirrored monochrome camera, hand skeleton and gesture smoothing.

## Features

- Cosmos: galaxy, solar system, Saturn and black hole.
- Nature: DNA double helix, butterfly, flower and jellyfish.
- Energy: portal, atom, wave and beating particle heart.
- Classics: tetrahedron, cube, pyramid, octahedron, icosahedron, prism and sphere.
- Category gallery, saved favorites, previous/next and shuffle.
- Keep one scene selected or switch a collection with 1–5 fingers, two open palms and a fist. Two open palms resize any scene.
- UZ / RU / EN interface with saved language preference.
- Camera-free mode: drag to rotate, scroll/pinch to scale; keys 1–7 select from the active gesture collection.
- Size, animation speed, glow, four palettes, cosmic/black/camera backgrounds, pause, energy pulse and focus mode.
- Space pauses, E triggers energy and H toggles focus when a form control is not focused.
- Auto, low and high graphics settings; auto reduces rendering cost after sustained low frame rates.
- Effects load on demand; unused effects are disposed after transitions to limit GPU memory.
- PNG snapshots and up to 30-second silent video recordings (WebM or MP4, depending on browser support).
- Share links preserve the chosen scene and palette; fullscreen where supported and in-app instructions.
- Camera permission/error recovery, cancellable startup, stream cleanup and GPU-to-CPU tracking fallback.
- Camera stops when its tab is hidden or the experience is closed.

## Privacy

Camera frames and hand landmarks stay inside the browser. No account, analytics, upload endpoint, microphone or external runtime CDN is used. Snapshots and recordings download to the visitor's device after they initiate capture. Language, graphics preferences and favorites use localStorage when available.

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

A modern browser with WebGL, WebAssembly, ES modules and import maps is required. Camera mode additionally needs a working camera and permission. Actual tracking accuracy depends on lighting, camera framing and hardware; keep the full hand in view. Browser restrictions and hardware can prevent fullscreen or camera access. Camera-free mode is available when no camera is present, but still requires WebGL. Video capture needs canvas captureStream and a supported MediaRecorder codec; it is capped at 1280×720 and 30 seconds. The solar system and atom are artistic representations, not to scale.

## Verification

`npm test` covers server health, asset availability and MIME types, cache revalidation, invalid requests, path traversal, gesture voting, tracking loss, two-hand classification, angle calculation, position smoothing, the 19-scene catalogue, gesture-to-scene mapping and share-link validation. Each of the 12 new effects is checked for finite geometry and transforms across animation steps, quality switching and GPU resource disposal. All 25 tests passed before publication. `npm run check` validates JavaScript syntax.

Browser checks confirmed the new desktop and 390-pixel mobile start screen, UZ/RU/EN switching and the unsupported-WebGL error path. The test browser had WebGL disabled, so live 3D rendering, captures and real-camera tracking remain unverified on physical devices.

Third-party code retains its original licences: Three.js (MIT), MediaPipe Tasks Vision (Apache-2.0). The hand model is distributed by Google MediaPipe. FeraVisual branding and original interface: fera.
