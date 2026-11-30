import { $, applyLanguage, setLanguage, status } from './ui.js';
let app;
let busy = false;
let launchId = 0;
applyLanguage();
$('language').addEventListener('change', e => setLanguage(e.target.value));
async function begin(mode) {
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
    else app.startDemo();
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
$('cancel').onclick = () => {
  ++launchId; app?.cancel(); busy = false;
  $('go').disabled = false; $('demo').disabled = false; $('cancel').hidden = true; status('ready');
};
$('go').disabled = false;
$('demo').disabled = false;
