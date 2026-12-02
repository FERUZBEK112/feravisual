import { $, tr, language, toast } from './ui.js';
import { CATALOG, BY_ID, CATEGORIES, PALETTES, filterScenes, sceneName, sceneDescription, sceneForGesture, sceneIcon } from './catalog.js';

export function initializeStudio({selected='galaxy',palette='original',onScene,onSettings,onBurst,onPause,onRecord,onFocus}) {
  let current=selected,category='all',favorites=[];
  try { const saved=JSON.parse(localStorage.getItem('fv.favorites')||'[]'); if(Array.isArray(saved)) favorites=saved.filter(id=>typeof id==='string'&&BY_ID[id]); } catch {}
  function renderGallery() {
    $('categories').replaceChildren();
    for(const id of CATEGORIES){const button=document.createElement('button');button.type='button';button.textContent=tr(id);button.setAttribute('aria-pressed',String(id===category));button.onclick=()=>{category=id;renderGallery();};$('categories').append(button);}
    $('sceneGrid').replaceChildren();
    const filtered=filterScenes(category,favorites);
    $('emptyFavorites').hidden=filtered.length>0;
    for(const scene of filtered){
      const button=document.createElement('button');button.type='button';button.className='scene-card';button.dataset.scene=scene.id;button.style.setProperty('--scene-color',scene.color);button.setAttribute('aria-pressed',String(current===scene.id));
      button.innerHTML=`<div class="scene-art">${sceneIcon(scene.id)}</div><div class="scene-card-text"><strong></strong><span></span></div><span class="scene-check" aria-hidden="true">${current===scene.id?'✓':''}</span>`;
      button.querySelector('strong').textContent=sceneName(scene.id,language);
      button.querySelector('.scene-card-text span').textContent=tr(scene.category);
      button.onclick=()=>{onScene(scene.id);$('studioDialog').close();};$('sceneGrid').append(button);
    }
  }
  function renderLegend(){
    $('legend').replaceChildren();
    for(const gesture of ['1','2','3','4','5','two','fist']){
      const id=sceneForGesture($('gestureCollection').value,gesture),def=BY_ID[id];
      const button=document.createElement('button');button.type='button';button.dataset.gesture=gesture;
      const label=gesture==='two'?tr('twoHands'):gesture==='fist'?tr('fistLabel'):gesture;
      button.textContent=label+' · '+sceneName(id,language);button.style.setProperty('--scene-color',def.color);button.onclick=()=>onScene(id);$('legend').append(button);
    }
  }
  function updateCurrent(id=current) {
    current=id;
    $('activeTitle').textContent=sceneName(id,language);$('activeDescription').textContent=sceneDescription(id,language);
    $('activeCategory').textContent=tr(BY_ID[id].category);
    $('scenePosition').textContent=String(CATALOG.findIndex(s=>s.id===id)+1).padStart(2,'0')+' / '+CATALOG.length;
    $('favorite').setAttribute('aria-pressed',String(favorites.includes(id)));
    $('favorite').textContent=favorites.includes(id)?'★':'☆';
    $('favorite').title=tr('favorite');$('favorite').setAttribute('aria-label',tr('favorite'));
    document.documentElement.style.setProperty('--scene-color',BY_ID[id].color);
    renderGallery();
  }
  $('openStudio').onclick=()=>{renderGallery();$('studioDialog').showModal();};
  $('openSettings').onclick=()=>$('settingsDialog').showModal();
  $('favorite').onclick=()=>{favorites=favorites.includes(current)?favorites.filter(id=>id!==current):[...favorites,current];try{localStorage.setItem('fv.favorites',JSON.stringify(favorites));}catch{}updateCurrent();};
  $('prevScene').onclick=()=>onScene(CATALOG[(CATALOG.findIndex(s=>s.id===current)+CATALOG.length-1)%CATALOG.length].id);
  $('nextScene').onclick=()=>onScene(CATALOG[(CATALOG.findIndex(s=>s.id===current)+1)%CATALOG.length].id);
  $('shuffle').onclick=()=>{const choices=CATALOG.filter(s=>s.id!==current);onScene(choices[Math.floor(Math.random()*choices.length)].id);};
  $('burst').onclick=onBurst;$('pauseMotion').onclick=onPause;$('record').onclick=onRecord;$('focus').onclick=onFocus;
  $('palette').value=PALETTES.includes(palette)?palette:'original';
  for(const key of ['size','speed','glow']) {
    const input=$(key);input.oninput=()=>{$(key+'Value').textContent=Number(input.value).toFixed(1)+'×';onSettings(key,Number(input.value));};
  }
  for(const key of ['palette','backdrop','controlMode','gestureCollection']) $(key).onchange=event=>{onSettings(key,event.target.value);if(key==='gestureCollection')renderLegend();};
  $('skeleton').onchange=event=>onSettings('skeleton',event.target.checked);
  $('resetView').onclick=()=>{for(const id of ['size','speed','glow']){$(id).value='1';$(id+'Value').textContent='1.0×';onSettings(id,1);}onSettings('reset',true);};
  $('share').onclick=async()=>{
    const url=new URL(location.href);url.search='';url.searchParams.set('scene',current);url.searchParams.set('palette',$('palette').value);
    try{await navigator.clipboard.writeText(url.href);toast('linkCopied');}
    catch{$('shareUrl').value=url.href;$('shareDialog').showModal();$('shareUrl').select();}
  };
  document.addEventListener('languagechange',()=>{updateCurrent();renderLegend();});
  updateCurrent();renderLegend();
  return {updateCurrent,renderLegend};
}
