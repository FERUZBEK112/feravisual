import { $, applyLanguage, setLanguage, status, language, tr } from './ui.js';
import { BY_ID, sceneName, sceneIcon } from './catalog.js';
let app;
let busy = false;
let launchId = 0;
applyLanguage();
$('language').addEventListener('change', e => setLanguage(e.target.value));
async function begin(mode, sceneId) {
  if (busy) return;
  const id = ++launchId;
  busy = true; $('go').disabled = true; $('demo').disabled = true;
  $('cancel').hidden = false;
  status('loading');
  try {
    if (!app) {
      const module = await import('./app.js');
      if (id !== launchId) return;
      app = module.createApp();
    }
    if (mode === 'camera') await app.startCamera();
    else app.startDemo(sceneId);
  } catch (error) {
    if (id !== launchId) return;
    console.error('FeraVisual startup:', error);
    status(/webgl|context|3d/i.test(error.message) ? 'webgl' : 'loadError', true);
  } finally {
    if (id === launchId) {
      busy = false; $('go').disabled = false; $('demo').disabled = false; $('cancel').hidden = true;
    }
  }
}
$('go').onclick = () => begin('camera');
$('demo').onclick = () => begin('demo');
$('cameraControl').onclick = () => app?.isCameraActive() ? app.startDemo() : begin('camera');
$('cancel').onclick = () => {
  ++launchId; app?.cancel(); busy = false;
  $('go').disabled = false; $('demo').disabled = false; $('cancel').hidden = true; status('ready');
};
$('go').disabled = false;
$('demo').disabled = false;

function renderFeatured(){
  $('featured').replaceChildren();
  for(const id of ['galaxy','solar','butterfly','portal']){
    const item=BY_ID[id],button=document.createElement('button');button.type='button';button.className='featured-card';button.style.setProperty('--card-color',item.color);
    button.innerHTML=sceneIcon(id)+'<div><strong></strong><span></span></div>';
    button.querySelector('strong').textContent=sceneName(id,language);button.querySelector('span').textContent=tr(item.category);
    button.onclick=()=>begin('demo',id);$('featured').append(button);
  }
}
renderFeatured();document.addEventListener('languagechange',renderFeatured);
// A lightweight static galaxy illustration keeps the launch screen fast and camera-free.
let seed=71;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const dots=[];
for(let i=0;i<1250;i++){const r=Math.pow(rnd(),.65)*220,a=i%4*Math.PI/2+r*.022+(rnd()-.5)*.42;const x=300+Math.cos(a)*r,y=240+Math.sin(a)*r*.45;const color=r<65?'#ffe0cf':r<130?'#dac4ff':'#9485ed';dots.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(.4+rnd()*1.1).toFixed(2)}" fill="${color}" opacity="${(.2+rnd()*.8).toFixed(2)}"/>`);}
$('heroGalaxy').innerHTML='<svg viewBox="0 0 600 480"><defs><radialGradient id="core"><stop stop-color="#fff3dc"/><stop offset=".17" stop-color="#e7c7ff" stop-opacity=".6"/><stop offset="1" stop-color="#9671f0" stop-opacity="0"/></radialGradient></defs><ellipse cx="300" cy="240" rx="160" ry="70" fill="url(#core)"/>'+dots.join('')+'<circle cx="300" cy="240" r="4" fill="#fff2dd"/></svg>';
