import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { makeServer } from '../server.mjs';
import http from 'node:http';
let server, base;
before(async () => {
  server = makeServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => new Promise(resolve => server.close(resolve)));
test('health check and application load independently of the camera', async () => {
  const health = await fetch(base + '/healthz');
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Kamerasiz sinash/);
  assert.equal(response.headers.get('permissions-policy'), 'camera=(self), microphone=(), geolocation=()');
});
test('local AI assets exist and have correct browser MIME types', async () => {
  const paths = {
    '/vendor/three/three.module.js': 'text/javascript',
    '/vendor/mediapipe/vision_bundle.mjs': 'text/javascript',
    '/vendor/mediapipe/wasm/vision_wasm_internal.wasm': 'application/wasm',
    '/models/hand_landmarker.task': 'application/octet-stream',
  };
  for (const [path, type] of Object.entries(paths)) {
    const response = await fetch(base + path, { method: 'HEAD' });
    assert.equal(response.status, 200, path);
    assert.ok(response.headers.get('content-type').startsWith(type));
    assert.ok(Number(response.headers.get('content-length')) > 1000);
  }
});
test('missing assets return 404 rather than HTML disguised as JavaScript', async () => {
  assert.equal((await fetch(base + '/missing.js')).status, 404);
  assert.equal((await fetch(base + '/package.json')).status, 404);
});
test('cache revalidation returns 304 for unchanged assets', async () => {
  const initial = await fetch(base + '/app.js');
  const etag = initial.headers.get('etag');
  assert.ok(etag);
  const unchanged = await fetch(base + '/app.js', { headers: { 'If-None-Match': etag } });
  assert.equal(unchanged.status, 304);
});
test('server rejects writes, malformed URLs, and encoded path traversal', async () => {
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
  for (const [path, expected] of [['/%zz',400], ['/..%2fpackage.json',403]]) {
    const code = await new Promise(resolve => {
      http.get(base + path, res => { res.resume(); resolve(res.statusCode); });
    });
    assert.equal(code, expected);
  }
});
