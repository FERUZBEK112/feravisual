import { CFG, OneEuro, fingerState, GestureStabilizer, classifyHands } from "./tracking.js";

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";

import { $, tr, shapeKeys, status, toast, applyLanguage } from "./ui.js";
import { createEffect } from './effects.js';
import { BY_ID, readSharedScene, sceneForGesture } from './catalog.js';
import { initializeStudio } from './studio-ui.js';
import { createCapture } from './capture.js';

export function createApp() {
const shared=readSharedScene(location.search);
let selected=shared.scene, animationTime=0, paused=false, burstAmount=0, focusMode=false;
const settings={size:1,speed:1,glow:1,palette:shared.palette,backdrop:'space',controlMode:'selected',gestureCollection:'cosmos',skeleton:true};
const rotation={x:0,y:0}, pointerMap=new Map();
const effects=new Map();
let studio,capture;
/* =====================================================================
   SOZLAMALAR — aniqlikni shu yerdan boshqarasiz
   ===================================================================== */


const SHAPE_DEFS = {
  1:    { name: "Tetraedr",   color: 0x35ff9a, geo: () => new THREE.TetrahedronGeometry(1) },
  2:    { name: "Kub",        color: 0x22e0ff, geo: () => new THREE.BoxGeometry(1.25, 1.25, 1.25) },
  3:    { name: "Piramida",   color: 0xffd93a, geo: () => new THREE.ConeGeometry(1, 1.4, 4, 1) },
  4:    { name: "Oktaedr",    color: 0xff9a2e, geo: () => new THREE.OctahedronGeometry(1.1) },
  5:    { name: "Ikosaedr",   color: 0xff6a3d, geo: () => new THREE.IcosahedronGeometry(1.05) },
  two:  { name: "Prizma",     color: 0xff4fa0, geo: () => new THREE.CylinderGeometry(1, 1, 1.15, 5, 1) },
  fist: { name: "Shar",       color: 0xcfd8ff, geo: () => new THREE.SphereGeometry(1, 12, 8) },
};
const video=$('video'), glCanvas=$('gl'), handCanvas=$('hands'), hctx=handCanvas.getContext('2d');

/* =====================================================================
   THREE.JS: fon (video) + 3D sahna + bloom
   ===================================================================== */
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true });
let quality = 'auto', effectiveLow = false, mode = 'home', running = false, rafId = 0, operation = 0, cameraStream = null;
let lastDetect = 0, adaptiveTime = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
try { const saved = localStorage.getItem('fv.quality'); if (['auto', 'low', 'high'].includes(saved)) quality = saved; } catch {}
$('quality').value = quality;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));

// Fon: video, oynalangan, oq-qora, qorong'ilashtirilgan, vinyetka bilan (bloom'ga tushmasligi uchun past yorqinlik)
const bgScene = new THREE.Scene();
const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const videoTex = new THREE.VideoTexture(video);
videoTex.colorSpace = THREE.SRGBColorSpace;
const bgMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: videoTex }, showVideo: { value: 0 }, dark: {value:0}, screen: { value: new THREE.Vector2(1, 1) }, vsize: { value: new THREE.Vector2(16, 9) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
    uniform sampler2D tex; uniform float showVideo; uniform float dark; uniform vec2 screen; uniform vec2 vsize; varying vec2 vUv;
    void main(){
      vec2 uv = vec2(1.0 - vUv.x, vUv.y);                       // oyna
      float s = max(screen.x / vsize.x, screen.y / vsize.y);    // object-fit: cover
      vec2 vuv = (uv * screen - (screen - vsize * s) * 0.5) / (vsize * s);
      vec3 c = texture2D(tex, vuv).rgb;
      float g = dot(c, vec3(0.299, 0.587, 0.114));
      g = pow(g, 1.15) * 0.42;                                    // bloom chegarasidan past
      float vig = 1.0 - smoothstep(0.35, 1.15, length(vUv - 0.5) * 1.6);
      vec3 backdrop = mix(mix(vec3(0.012, 0.012, 0.025), vec3(0.032, 0.022, 0.06), vig),vec3(0.0),dark);
      gl_FragColor = vec4(mix(backdrop, vec3(g * vig) * vec3(0.95, 0.97, 1.05), showVideo), 1.0);
    }`,
  depthWrite: false, depthTest: false,
});
bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat));

// Asosiy sahna: perspektiv kamera, z=0 tekisligida 1 birlik = 1 piksel
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 1, 10000);
const starPositions=[];for(let i=0;i<550;i++){const a=i*2.399963;starPositions.push(Math.cos(a)*Math.sqrt(i/550)*2200,Math.sin(a)*Math.sqrt(i/550)*1400,-250-(i%17)*40);}
const starGeometry=new THREE.BufferGeometry();starGeometry.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
const stars=new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xbab2e8,size:1.4,sizeAttenuation:false,transparent:true,opacity:.35,depthWrite:false}));scene.add(stars);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(bgScene, bgCam));
const mainPass = new RenderPass(scene, camera); mainPass.clear = false; mainPass.clearDepth = true;
composer.addPass(mainPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 1.35, 0.55, 0.5);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const lineMaterials = [];
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h;
  camera.position.set(0, 0, (h / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  camera.updateProjectionMatrix();
  bgMat.uniforms.screen.value.set(w, h);
  const dpr = renderer.getPixelRatio();
  handCanvas.width = Math.round(w * dpr); handCanvas.height = Math.round(h * dpr);
  hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const m of lineMaterials) m.resolution.set(w, h);
}
addEventListener("resize", resize);

/* ---------- Neon simli shakllar ---------- */
function buildShape(key) {
  const def = SHAPE_DEFS[key];
  const geo = def.geo();
  const edges = new THREE.EdgesGeometry(geo, 1);
  const group = new THREE.Group();
  const color = new THREE.Color(def.color);

  const lg = new LineSegmentsGeometry().fromEdgesGeometry(edges);
  // Tashqi yorqin chiziq (bloom shu orqali nur sochadi)
  const glowMat = new LineMaterial({ color: color.clone().multiplyScalar(1.6), linewidth: 3.2, transparent: true });
  // Ichki oq yadro — "neon naycha" effekti
  const coreMat = new LineMaterial({ color: color.clone().lerp(new THREE.Color(1, 1, 1), 0.7), linewidth: 1.1, transparent: true });
  lineMaterials.push(glowMat, coreMat);
  group.add(new LineSegments2(lg, glowMat), new LineSegments2(lg, coreMat));

  // Uchlardagi nuqtalar
  const pos = geo.attributes.position, seen = new Set(), pts = [];
  for (let i = 0; i < pos.count; i++) {
    const k = [pos.getX(i), pos.getY(i), pos.getZ(i)].map(v => v.toFixed(3)).join();
    if (!seen.has(k)) { seen.add(k); pts.push(pos.getX(i), pos.getY(i), pos.getZ(i)); }
  }
  if (pts.length / 3 <= 40) {
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const pm = new THREE.PointsMaterial({ color: 0xffffff, size: 5, sizeAttenuation: false, transparent: true });
    group.add(new THREE.Points(pg, pm));
  }
  group.visible = false;
  scene.add(group);
  geo.dispose(); edges.dispose();
  return { key, group, color, presence: 0, spin: 0, mats: group.children.map(c => c.material), baseColors:group.children.map(c=>c.material.color.clone()) };
}
const shapes = Object.fromEntries(Object.keys(SHAPE_DEFS).map(k => [k, buildShape(k)]));
resize();

/* =====================================================================
   FILTRLAR VA GEOMETRIYA
   ===================================================================== */
// Videoning normallashgan koordinatasi -> ekran piksellari (object-fit: cover + oyna)
function toScreen(p) {
  const vw = video.videoWidth || 1280, vh = video.videoHeight || 720, sw = innerWidth, sh = innerHeight;
  const s = Math.max(sw / vw, sh / vh), dw = vw * s, dh = vh * s;
  return { x: sw - ((sw - dw) / 2 + p.x * dw), y: (sh - dh) / 2 + p.y * dh };
}

/* =====================================================================
   QO'LNI TAHLIL QILISH
   ===================================================================== */

const handMem = new Map(); // har bir qo'l uchun: filtrlar va barmoq holatlari (gisterezis)

function getMem(key) {
  if (!handMem.has(key)) handMem.set(key, {
    filters: Array.from({ length: 21 }, () => [new OneEuro(CFG.filterMinCutoff, CFG.filterBeta), new OneEuro(CFG.filterMinCutoff, CFG.filterBeta)]),
    open: [false, false, false, false, false], seen: 0,
  });
  return handMem.get(key);
}

function analyzeHand(norm, world, key, t) {
  const mem = getMem(key); mem.seen = t;
  mem.open = fingerState(world, mem.open);

  // 2) Ekran koordinatalari — One Euro filtri bilan silliqlangan
  const px = norm.map((p, i) => { const s = toScreen(p); return { x: mem.filters[i][0].filter(s.x, t), y: mem.filters[i][1].filter(s.y, t) }; });
  const palm = { x: (px[0].x + px[5].x + px[9].x + px[13].x + px[17].x) / 5, y: (px[0].y + px[5].y + px[9].y + px[13].y + px[17].y) / 5 };
  const size = Math.hypot(px[0].x - px[9].x, px[0].y - px[9].y);
  const roll = Math.atan2(px[9].x - px[0].x, -(px[9].y - px[0].y));
  return { key, px, palm, size, roll, open: [...mem.open], count: mem.open.filter(Boolean).length };
}

/* =====================================================================
   IMO-ISHORA BARQARORLASHTIRISH (ovoz berish)
   ===================================================================== */
const voter = new GestureStabilizer();
let gesture = null;
function stabilize(raw, t) { gesture = voter.update(raw, t); return gesture; }

/* =====================================================================
   SHAKL HOLATI (prujina bilan silliq harakat)
   ===================================================================== */
const pose = { x: innerWidth / 2, y: innerHeight / 2, s: 120, roll: 0, tx: innerWidth / 2, ty: innerHeight / 2, ts: 120, troll: 0, init: false };

function targetFromHands(hands, g) {
  if (!hands.length || !g) return;
  if (g === "two" && hands.length === 2) {
    const [a, b] = hands[0].palm.x < hands[1].palm.x ? [hands[0], hands[1]] : [hands[1], hands[0]];
    const d = Math.hypot(b.palm.x - a.palm.x, b.palm.y - a.palm.y);
    pose.tx = (a.palm.x + b.palm.x) / 2;
    pose.ty = Math.min(a.palm.y, b.palm.y) - Math.max(a.size, b.size) * 1.2 - d * 0.18;
    pose.ts = d * 0.33;
    pose.troll = Math.atan2(b.palm.y - a.palm.y, b.palm.x - a.palm.x);
  } else {
    const h = hands.reduce((m, x) => (x.count > m.count ? x : m), hands[0]);
    const lift = g === "fist" ? 1.5 : 2.0 + (h.count - 1) * 0.12;
    pose.tx = h.palm.x + Math.sin(h.roll) * h.size * lift;
    pose.ty = h.palm.y - Math.cos(h.roll) * h.size * lift;
    pose.ts = h.size * (g === "fist" ? 0.42 : 0.5 + h.count * 0.07);
    pose.troll = -h.roll * 0.7;
  }
  pose.ts = Math.min(Math.max(pose.ts, 20), innerWidth * 0.30, innerHeight * 0.32);
  const margin = Math.min(pose.ts * 1.2, innerWidth * 0.35);
  pose.tx = Math.max(margin, Math.min(innerWidth - margin, pose.tx));
  pose.ty = Math.max(margin + 50, Math.min(innerHeight - margin - 145, pose.ty));
  if (!pose.init) { Object.assign(pose, { x: pose.tx, y: pose.ty, s: pose.ts, roll: pose.troll, init: true }); }
}

/* =====================================================================
   QO'L SKELETINI CHIZISH
   ===================================================================== */
const LINKS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
               [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const TIPS = [4, 8, 12, 16, 20];
function drawHands(hands, accent) {
  hctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const h of hands) {
    const p = h.px;
    hctx.lineWidth = 1.2; hctx.strokeStyle = "rgba(200,220,255,0.22)";
    hctx.beginPath(); for (const [a, b] of LINKS) { hctx.moveTo(p[a].x, p[a].y); hctx.lineTo(p[b].x, p[b].y); } hctx.stroke();
    hctx.fillStyle = "rgba(220,230,255,0.45)";
    for (let i = 0; i < 21; i++) { if (TIPS.includes(i)) continue; hctx.beginPath(); hctx.arc(p[i].x, p[i].y, 1.8, 0, 7); hctx.fill(); }
    TIPS.forEach((ti, f) => {
      const on = h.open[f];
      hctx.beginPath(); hctx.arc(p[ti].x, p[ti].y, on ? 6 : 3, 0, 7);
      hctx.strokeStyle = on ? accent : "rgba(220,230,255,0.4)"; hctx.lineWidth = on ? 2 : 1;
      hctx.shadowColor = accent; hctx.shadowBlur = on ? 12 : 0; hctx.stroke(); hctx.shadowBlur = 0;
    });
  }
}

/* =====================================================================
   ASOSIY SIKL
   ===================================================================== */
let landmarker = null, lastVideoTime = -1, hands = [];
const clock = new THREE.Clock();
let fpsAcc = 0, fpsN = 0, prevGesture = undefined;

function frame() {
  if (!running) return;
  rafId = requestAnimationFrame(frame);
  if (document.hidden) return;
  const elapsed = clock.getDelta(), dt = Math.min(elapsed, 0.05), t = clock.elapsedTime;
  fpsAcc += elapsed; fpsN++; if (fpsAcc > 0.5) { $("fps").textContent = Math.round(fpsN / fpsAcc) + " fps"; fpsAcc = 0; fpsN = 0; }

  if (quality === 'auto' && !effectiveLow && mode !== 'home') {
    adaptiveTime = elapsed > 0.038 ? adaptiveTime + elapsed : Math.max(0, adaptiveTime - elapsed * 0.4);
    if (adaptiveTime > 4) { effectiveLow = true; applyQuality(); }
  }
  if (mode === 'camera' && landmarker && video.readyState >= 2 && video.currentTime !== lastVideoTime && performance.now() - lastDetect > (effectiveLow ? 66 : 33)) {
    lastDetect = performance.now();
    try {
    lastVideoTime = video.currentTime;
    const res = landmarker.detectForVideo(video, performance.now());
    const used = new Set();
    hands = res.landmarks.map((lm, i) => {
      let key = res.handedness?.[i]?.[0]?.categoryName || "H" + i;
      if (used.has(key)) key += i; used.add(key);
      return analyzeHand(lm, res.worldLandmarks[i], key, t);
    });
    for (const [k, m] of handMem) if (t - m.seen > 1) handMem.delete(k); // eskirgan qo'llarni tozalash

    const raw = classifyHands(hands);
    stabilize(raw, t);
    targetFromHands(hands, gesture);
    } catch (error) { console.error('Tracking stopped:', error); showHome('runtime', true); return; }
  }
  if (!paused && !reducedMotion) animationTime += dt*settings.speed;
  burstAmount=Math.max(0,burstAmount-dt*1.1);
  if (mode === 'demo') {
    pose.ts=Math.min(innerWidth*.21,innerHeight*.255,240);
    pose.tx=innerWidth/2;pose.ty=innerHeight*(innerWidth<720?.44:.48);pose.troll=0;
  }
  if (mode==='camera' && settings.controlMode==='gesture' && gesture) {
    const id=sceneForGesture(settings.gestureCollection,gesture);if(id&&id!==selected)chooseScene(id,false);
  }
  if (gesture !== prevGesture) {
    prevGesture=gesture;
    $('num').textContent=!gesture?'–':gesture==='two'?'2×':gesture==='fist'?'0':gesture;
    $('shapeName').textContent=gesture==='two'?tr('twoHands'):tr('gestureCount');
  }
  $('dot').classList.toggle('on',mode==='demo'||hands.length>0);
  drawHands(settings.skeleton?hands:[],BY_ID[selected].color);
  bgMat.uniforms.showVideo.value=mode==='camera'&&settings.backdrop==='camera'?1:0;
  bgMat.uniforms.dark.value=settings.backdrop==='dark'?1:0;
  stars.visible=settings.backdrop==='space';
  bloom.strength=settings.glow*(1.05+burstAmount*.65);
  stars.rotation.z=animationTime*.004;

  // Prujina bilan silliq harakat
  const k = 1 - Math.exp(-dt * 14), ks = 1 - Math.exp(-dt * 9);
  pose.x += (pose.tx - pose.x) * k; pose.y += (pose.ty - pose.y) * k;
  pose.s += (pose.ts - pose.s) * ks; pose.roll += (pose.troll - pose.roll) * ks;

  const objectScale=pose.s*settings.size*(1+burstAmount*.13);
  for (const sh of Object.values(shapes)) {
    const target=sh.key===selected?1:0;
    sh.presence+=(target-sh.presence)*(1-Math.exp(-dt*(target?7:12)));
    sh.group.visible=sh.presence>.01;
    if(!sh.group.visible)continue;
    sh.group.position.set(pose.x-innerWidth/2,innerHeight/2-pose.y,0);
    sh.group.scale.setScalar(Math.max(.001,objectScale*sh.presence));
    sh.group.rotation.set(.45+rotation.x,animationTime*.35+rotation.y,pose.roll);
    const tint=new THREE.Color(settings.palette==='aurora'?0x83ffce:settings.palette==='sunset'?0xffa478:settings.palette==='ice'?0x9bdaff:0xffffff);
    sh.mats.forEach((m,i)=>{m.opacity=sh.presence;m.color.copy(sh.baseColors[i]).multiply(tint);});
  }
  if(!SHAPE_DEFS[selected])ensureEffect(selected);
  for(const [id,entry] of effects){
    const target=id===selected?1:0;entry.presence+=(target-entry.presence)*(1-Math.exp(-dt*8));entry.holder.visible=entry.presence>.01;
    if(!entry.holder.visible)continue;
    entry.holder.position.set(pose.x-innerWidth/2,innerHeight/2-pose.y,0);
    entry.holder.scale.setScalar(Math.max(.001,objectScale*entry.presence));
    entry.holder.rotation.set(rotation.x,rotation.y,pose.roll);
    entry.effect.update(animationTime,1+burstAmount);
    entry.effect.setAppearance(entry.presence,settings.palette);
  }
  // Retain only a few recently selected effects. Dispose GPU buffers on eviction.
  if(effects.size>4){for(const [id,e] of effects){if(id!==selected&&e.presence<.01){scene.remove(e.holder);e.effect.dispose();effects.delete(id);if(effects.size<=4)break;}}}
  composer.render();
  capture?.frame();
}
function ensureEffect(id){
  if(effects.has(id))return effects.get(id);
  const effect=createEffect(id),holder=new THREE.Group();holder.add(effect.group);scene.add(holder);effect.setQuality(effectiveLow);
  const entry={effect,holder,presence:0};effects.set(id,entry);return entry;
}
function chooseScene(id,manual=true){
  if(!BY_ID[id])return;
  if(!SHAPE_DEFS[id])ensureEffect(id);
  selected=id;
  if(manual){settings.controlMode='selected';$('controlMode').value='selected';}
  studio?.updateCurrent(id);
  refreshLabels();
}
function togglePause(){paused=!paused;$('pauseMotion').textContent=tr(paused?'resumeMotion':'pauseMotion');$('pauseMotion').dataset.i18n=paused?'resumeMotion':'pauseMotion';$('pauseMotion').setAttribute('aria-pressed',String(paused));}
function toggleFocus(){focusMode=!focusMode;document.body.classList.toggle('focus-mode',focusMode);$('exitFocus').hidden=!focusMode;}
function changeSetting(key,value){
  if(key==='reset'){rotation.x=0;rotation.y=0;return;}
  settings[key]=value;
  if(key==='controlMode'||key==='gestureCollection')refreshLabels();
}

function resetTracking() {
  hands = []; gesture = null; prevGesture = undefined;
  lastVideoTime = -1; lastDetect = 0; voter.reset(); handMem.clear(); pose.init = false;
}
function stopCamera() {
  if (cameraStream) cameraStream.getTracks().forEach(track => { track.onended = null; track.stop(); });
  cameraStream = null;
  video.pause(); video.srcObject = null;
  bgMat.uniforms.showVideo.value = 0;
  if (landmarker) { try { landmarker.close(); } catch {} landmarker = null; }
  resetTracking();
}
function showHome(message = 'ready', error = false) {
  operation++;
  capture?.stop();
  running = false; cancelAnimationFrame(rafId); stopCamera(); mode = 'home';
  $('experience').hidden=true;document.body.classList.remove('camera-mode');
  if(focusMode)toggleFocus();
  $('start').hidden = false;
  $('toolbar').hidden = true; $('legend').hidden = true; $('modeHint').hidden = true;
  $('num').textContent = '–'; $('shapeName').textContent = tr('waiting'); $('dot').classList.remove('on');
  hctx.clearRect(0, 0, innerWidth, innerHeight);
  status(message, error);
}
function applyQuality() {
  if (quality !== 'auto') effectiveLow = quality === 'low';
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, effectiveLow ? 1 : quality === 'high' ? 2 : 1.5));
  bloom.enabled = !effectiveLow;
  composer.setPixelRatio(renderer.getPixelRatio());
  for(const e of effects.values())e.effect.setQuality(effectiveLow);
  starGeometry.setDrawRange(0,effectiveLow?220:550);
  resize();
}
function refreshLabels() {
  $('counter').hidden=mode!=='camera';
  $('legend').hidden=mode==='home'||settings.controlMode!=='gesture';
  $('shapeName').textContent = tr(gesture==='two'?'twoHands':'gestureCount');
  $('cameraControl').dataset.i18n = mode === 'camera' ? 'stop' : 'camera';
  $('cameraControl').textContent = tr(mode === 'camera' ? 'stop' : 'camera');
  $('modeHint').textContent = tr(mode === 'demo' ? 'hint' : 'tracking');
  $('fullscreen').textContent = tr(document.fullscreenElement ? 'exitFull' : 'full');
  $('fullscreen').dataset.i18n = document.fullscreenElement ? 'exitFull' : 'full';
}
function activate(nextMode) {
  mode = nextMode;
  $('start').hidden=true;$('experience').hidden=false;$('toolbar').hidden=false;$('modeHint').hidden=false;
  document.body.classList.toggle('camera-mode',mode==='camera');
  refreshLabels(); applyQuality();
  adaptiveTime = 0;
  if (!running) { running = true; clock.start(); fpsAcc = 0; fpsN = 0; frame(); }
}
function startDemo(id) {
  if(id&&BY_ID[id])chooseScene(id);
  operation++; stopCamera();
  if(settings.backdrop==='camera'){settings.backdrop='space';$('backdrop').value='space';}
  pose.tx=innerWidth/2;pose.ty=innerHeight*.44;pose.troll=0;
  chooseScene(selected,false);
  activate('demo');
}
async function createLandmarker(files, HandLandmarker, delegate) {
  return HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: '/models/hand_landmarker.task', delegate },
    runningMode: 'VIDEO', numHands: 2,
    minHandDetectionConfidence: 0.7, minHandPresenceConfidence: 0.6, minTrackingConfidence: 0.6,
  });
}
async function startCamera() {
  showHome();
  const current = ++operation;
  let created = null;
  try {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      status('secure', true); return;
    }
    status('cameraLoading');
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 }, facingMode: 'user' }, audio: false,
    });
    if (current !== operation || document.hidden) { stream.getTracks().forEach(track => track.stop()); if(current===operation)showHome('paused'); return; }
    cameraStream = stream;
    stream.getVideoTracks().forEach(track => { track.onended = () => showHome('cameraEnded', true); });
    video.srcObject = stream;
    await video.play();
    if (current !== operation) return;
    bgMat.uniforms.vsize.value.set(video.videoWidth || 1280, video.videoHeight || 720);
    status('modelLoading');
    const { FilesetResolver, HandLandmarker } = await import('/vendor/mediapipe/vision_bundle.mjs');
    if (current !== operation) return;
    const files = await FilesetResolver.forVisionTasks('/vendor/mediapipe/wasm');
    if (current !== operation) return;
    try { created = await createLandmarker(files, HandLandmarker, 'GPU'); }
    catch {
      if (current !== operation) return;
      status('cpu'); created = await createLandmarker(files, HandLandmarker, 'CPU');
    }
    if (current !== operation || document.hidden) { created.close(); return; }
    landmarker = created;
    settings.backdrop='camera';$('backdrop').value='camera';
    chooseScene(selected,false);
    resetTracking();
    activate('camera');
  } catch (error) {
    if (current !== operation) { if (created) created.close(); return; }
    console.error('Camera start:', error);
    const key = error.name === 'NotAllowedError' || error.name === 'SecurityError' ? 'denied'
      : error.name === 'NotFoundError' ? 'missing'
      : error.name === 'NotReadableError' || error.name === 'AbortError' ? 'busy' : 'loadError';
    showHome(key, true);
  }
}
$('home').onclick = () => showHome('stopped');
$('quality').onchange = event => {
  quality = event.target.value;
  effectiveLow = quality === 'low'; adaptiveTime = 0;
  try { localStorage.setItem('fv.quality', quality); } catch {}
  applyQuality();
};
$('help').onclick = () => $('helpDialog').showModal();
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else toast('fullError');
  } catch { toast('fullError'); }
};
document.addEventListener('fullscreenchange', refreshLabels);
document.addEventListener('languagechange', refreshLabels);
studio=initializeStudio({selected,palette:settings.palette,onScene:chooseScene,onSettings:changeSetting,onBurst:()=>{burstAmount=1.8;},onPause:togglePause,onRecord:()=>capture.toggle(),onFocus:toggleFocus});
capture=createCapture({canvas:glCanvas,hands:handCanvas,render:()=>composer.render()});
$('exitFocus').onclick=toggleFocus;
function pointerDistance(){const p=[...pointerMap.values()];return p.length>1?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0;}
function setSize(value){settings.size=Math.max(.4,Math.min(1.8,value));$('size').value=settings.size;$('sizeValue').textContent=settings.size.toFixed(1)+'×';}
glCanvas.addEventListener('pointerdown',event=>{if(mode!=='demo')return;glCanvas.setPointerCapture(event.pointerId);pointerMap.set(event.pointerId,{x:event.clientX,y:event.clientY});});
glCanvas.addEventListener('pointermove',event=>{
  if(!pointerMap.has(event.pointerId)||mode!=='demo')return;
  const old=pointerMap.get(event.pointerId),distance=pointerDistance();
  pointerMap.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointerMap.size===1){rotation.y+=(event.clientX-old.x)*.008;rotation.x=Math.max(-1.5,Math.min(1.5,rotation.x+(event.clientY-old.y)*.008));}
  else if(distance>0)setSize(settings.size*pointerDistance()/distance);
});
for(const eventName of ['pointerup','pointercancel','lostpointercapture'])glCanvas.addEventListener(eventName,event=>{pointerMap.delete(event.pointerId);});
glCanvas.addEventListener('wheel',event=>{if(mode!=='demo')return;event.preventDefault();setSize(settings.size-event.deltaY*.001);},{passive:false});
addEventListener('keydown',event=>{
  if(event.target.matches('button,select,input,textarea')||document.querySelector('dialog[open]')||mode==='home')return;
  if(event.key===' '){event.preventDefault();togglePause();}
  if(event.key.toLowerCase()==='e')burstAmount=1.8;
  if(event.key.toLowerCase()==='h')toggleFocus();
  if(event.key==='Escape'&&focusMode)toggleFocus();
  if(/^[1-7]$/.test(event.key))chooseScene(sceneForGesture(settings.gestureCollection,shapeKeys[Number(event.key)-1]));
});
addEventListener('pagehide', () => showHome('paused'));
document.addEventListener('visibilitychange', () => {
  if(document.hidden){capture?.stop();pointerMap.clear();}
  if (document.hidden && (cameraStream || mode === 'camera')) showHome('paused');
  if(!document.hidden)clock.getDelta();
});
glCanvas.addEventListener('webglcontextlost', event => { event.preventDefault(); showHome('webgl', true); });
applyLanguage();
return { startCamera, startDemo, chooseScene, isCameraActive:()=>mode==='camera', cancel: () => showHome() };
}
