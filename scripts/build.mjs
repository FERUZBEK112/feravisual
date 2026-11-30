import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const modelUrl = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const sha = 'fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1';
await mkdir('.cache', { recursive: true });
let model;
try { model = await readFile('.cache/hand_landmarker.task'); } catch {}
const valid = data => data && createHash('sha256').update(data).digest('hex') === sha;
if (!valid(model)) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(modelUrl, { signal: AbortSignal.timeout(90000) });
      if (!response.ok) throw new Error('Model download HTTP ' + response.status);
      model = Buffer.from(await response.arrayBuffer());
      if (!valid(model)) throw new Error('Model checksum mismatch');
      await writeFile('.cache/hand_landmarker.task', model);
      break;
    } catch (error) { if (attempt === 2) throw error; }
  }
}
await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', { recursive: true });
await mkdir('dist/vendor/three', { recursive: true });
await cp('node_modules/three/build/three.module.js', 'dist/vendor/three/three.module.js');
await cp('node_modules/three/examples/jsm', 'dist/vendor/three/addons', { recursive: true });
await cp('node_modules/three/LICENSE', 'dist/vendor/three/LICENSE.txt');
await mkdir('dist/vendor/mediapipe', { recursive: true });
await cp('node_modules/@mediapipe/tasks-vision/vision_bundle.mjs', 'dist/vendor/mediapipe/vision_bundle.mjs');
await cp('node_modules/@mediapipe/tasks-vision/wasm', 'dist/vendor/mediapipe/wasm', { recursive: true });
await mkdir('dist/models', { recursive: true });
await writeFile('dist/models/hand_landmarker.task', model);
console.log('FeraVisual built. Three.js, MediaPipe WASM and verified hand model are self-hosted.');
