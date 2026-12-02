import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, BY_ID, CATEGORIES, filterScenes, sceneForGesture, readSharedScene } from '../public/catalog.js';
import { createEffect } from '../public/effects.js';

test('gallery provides 19 distinct scenes with full translations and valid categories',()=>{
  assert.equal(CATALOG.length,19);
  assert.equal(new Set(CATALOG.map(s=>s.id)).size,19);
  assert.equal(filterScenes('shapes').length,7);
  for(const scene of CATALOG){assert.ok(CATEGORIES.includes(scene.category));assert.equal(scene.names.length,3);assert.ok(scene.names.every(Boolean));assert.equal(scene.descriptions.length,3);}
  assert.deepEqual(filterScenes('favorites',['galaxy','not-a-scene']).map(s=>s.id),['galaxy']);
});
test('all gesture collections map every supported gesture to an existing scene',()=>{
  for(const category of ['cosmos','nature','energy','shapes'])for(const gesture of ['1','2','3','4','5','two','fist']){
    const scene=BY_ID[sceneForGesture(category,gesture)];assert.ok(scene);assert.equal(scene.category,category);
  }
  assert.equal(sceneForGesture('cosmos','none'),null);
  assert.equal(sceneForGesture('shapes','fist'),'fist');
});
test('shared links validate inputs instead of treating arbitrary URL values as scene IDs',()=>{
  assert.deepEqual(readSharedScene('?scene=solar&palette=ice'),{scene:'solar',palette:'ice'});
  assert.deepEqual(readSharedScene('?scene=__proto__&palette=bad'),{scene:'galaxy',palette:'original'});
  assert.deepEqual(readSharedScene('?scene=%3Cscript%3E'),{scene:'galaxy',palette:'original'});
});
for(const scene of CATALOG.filter(s=>s.category!=='shapes')){
  test(scene.id+': builds and animates finite 3D geometry; quality changes restore full detail',()=>{
    const effect=createEffect(scene.id);const pointCounts=[];
    for(const t of [0,.16,2,40]){effect.update(t,1.8);effect.setAppearance(.75,'aurora');effect.group.updateMatrixWorld(true);
      effect.group.traverse(object=>{
        assert.ok(object.matrixWorld.elements.every(Number.isFinite),object.type);
        const positions=object.geometry?.attributes.position;
        if(positions)assert.ok(positions.array.every(Number.isFinite),scene.id+' positions');
      });
    }
    effect.group.traverse(object=>{if(object.isPoints)pointCounts.push([object,object.geometry.attributes.position.count]);});
    effect.setQuality(true);for(const [object,count] of pointCounts)assert.ok(object.geometry.drawRange.count<count);
    effect.setQuality(false);for(const [object,count] of pointCounts)assert.equal(object.geometry.drawRange.count,count);
    const geometries=new Set();effect.group.traverse(object=>{if(object.geometry)geometries.add(object.geometry);});
    let disposed=0;for(const geometry of geometries)geometry.addEventListener('dispose',()=>disposed++);
    effect.dispose();assert.equal(disposed,geometries.size);
  });
}
