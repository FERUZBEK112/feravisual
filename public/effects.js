import * as THREE from 'three';

function random(seed=73) { return () => { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; }; }
const TAU=Math.PI*2;
const vector=(x,y,z=0)=>new THREE.Vector3(x,y,z);
function line(points,color,opacity=.6,loop=false) {
  const g=new THREE.BufferGeometry().setFromPoints(points);
  return new (loop?THREE.LineLoop:THREE.Line)(g,new THREE.LineBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false}));
}
function ring(radius,color,opacity=.5) { return line(Array.from({length:128},(_,i)=>vector(Math.cos(i/128*TAU)*radius,Math.sin(i/128*TAU)*radius)),color,opacity,true); }
function sphere(radius,color) { return new THREE.Mesh(new THREE.SphereGeometry(radius,24,16),new THREE.MeshBasicMaterial({color,transparent:true})); }
function cloud(positions,colors,size=3) {
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const material=new THREE.ShaderMaterial({
    uniforms:{uOpacity:{value:1},uSize:{value:size},uTint:{value:new THREE.Color(0xffffff)}},
    vertexShader:'attribute vec3 color; varying vec3 vColor; uniform float uSize; void main(){vColor=color; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=uSize;}',
    fragmentShader:'varying vec3 vColor; uniform vec3 uTint; uniform float uOpacity; void main(){float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; float a=pow(1.-d,1.7); gl_FragColor=vec4(vColor*uTint,a*uOpacity);}',
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
  });
  return new THREE.Points(geometry,material);
}
function colorAt(a,b,t){ return new THREE.Color(a).lerp(new THREE.Color(b),t); }
function particleData(count,fn,first,last) {
  const positions=[],colors=[],rand=random();
  for(let i=0;i<count;i++){ const point=fn(i,rand); positions.push(...point); colors.push(...colorAt(first,last,rand()).toArray()); }
  return {positions,colors};
}
function spiral(count,inner,outer,first,last,arms=4) {
  const rand=random(147), positions=[],colors=[];
  for(let i=0;i<count;i++) {
    const r=inner+(outer-inner)*Math.pow(rand(),.7), a=i%arms/arms*TAU+r*3.1+(rand()-.5)*(.4+r*.15);
    positions.push(Math.cos(a)*r,(rand()-.5)*.13*(1-r/outer+.1),Math.sin(a)*r);
    colors.push(...colorAt(first,last,r/outer).multiplyScalar(.7+rand()*.7).toArray());
  }
  return cloud(positions,colors,3.6);
}

export function createEffect(id,{low=false}={}) {
  const group=new THREE.Group(), movers=[], points=[];
  const count=low?1000:2600;
  let animate=()=>{};
  if(id==='galaxy') {
    const disk=spiral(count,0,1.6,0xffeed5,0x8365ff); group.add(disk); points.push(disk);
    group.add(sphere(.085,0xfff0da));
    const d=particleData(low?180:500,(i,r)=>{const a=r()*TAU,b=r()*TAU,rad=.1+r()*.42;return [Math.sin(a)*Math.cos(b)*rad,Math.sin(b)*rad*.5,Math.cos(a)*rad];},0xffe2bb,0xa9bfff);
    const core=cloud(d.positions,d.colors,3); group.add(core); points.push(core);
    group.rotation.x=.55;
    animate=(t)=>{disk.rotation.y=t*.1;core.rotation.y=-t*.06;};
  } else if(id==='solar') {
    group.add(sphere(.22,0xffc363));
    const corona=ring(.27,0xff9456); group.add(corona);
    const planetColors=[0xa69584,0xefc18d,0x4caeff,0xe7835e,0xd9b18d,0xefce96,0x91dbde,0x628cff];
    planetColors.forEach((color,i)=>{
      const radius=.37+i*.145, orbit=ring(radius,0x73688b,.3); orbit.rotation.x=Math.PI/2; group.add(orbit);
      const pivot=new THREE.Group(), planet=sphere([.03,.048,.052,.04,.105,.086,.065,.062][i],color);
      planet.position.x=radius; pivot.add(planet); group.add(pivot); movers.push(pivot);
      if(i===5) {const rings=ring(.135,0xd9c29c,.85);rings.rotation.x=1.12;planet.add(rings);}
      if(i===2) {const moon=sphere(.013,0xeeeeff); moon.position.set(.08,0,.01);planet.add(moon);}
    });
    group.rotation.x=.35;
    animate=t=>movers.forEach((pivot,i)=>{pivot.rotation.y=t*(.7-i*.07)+i*1.2;});
  } else if(id==='saturn') {
    const planet=sphere(.62,0xc6a17e); group.add(planet);
    for(let i=0;i<13;i++){const latitude=(i/12-.5)*Math.PI*.85;const stripe=ring(Math.cos(latitude)*.623,[0xf7d4ab,0x92765e,0xddbb96][i%3],.65);stripe.rotation.x=Math.PI/2;stripe.position.y=Math.sin(latitude)*.623;group.add(stripe);}
    for(let i=0;i<20;i++){const r=ring(.81+i*.021,[0xdfc5a8,0xa09cae,0xf0d7b5][i%3],.3+(i%3)*.15);r.rotation.x=Math.PI/2;group.add(r);}
    const moon=sphere(.08,0xd9e2fa);group.add(moon);group.rotation.z=.32;group.rotation.x=.35;
    animate=t=>moon.position.set(Math.cos(t*.32)*1.5,.32,Math.sin(t*.32)*1.5);
  } else if(id==='blackhole') {
    const d=spiral(count,.42,1.45,0xffefd4,0xff6d30,7);group.add(d);points.push(d);
    const hole=sphere(.40,0x010106);hole.material.transparent=false;hole.material.depthWrite=true;hole.userData.noTint=true;group.add(hole);
    const lens=ring(.45,0xffe4a2,.95);group.add(lens);
    const outer=ring(.50,0xff8e4a,.45);group.add(outer);
    group.rotation.x=.38;
    animate=t=>{d.rotation.y=t*.45;lens.rotation.x=Math.sin(t*.2)*.1;};
  } else if(id==='dna') {
    const a=[],b=[];for(let i=0;i<120;i++){const y=i/119*2.8-1.4,angle=i/119*TAU*2.1;a.push(vector(Math.cos(angle)*.43,y,Math.sin(angle)*.43));b.push(vector(-Math.cos(angle)*.43,y,-Math.sin(angle)*.43));}
    group.add(line(a,0x6df4dc,.9),line(b,0xbb8cff,.9));
    for(let i=0;i<120;i+=5){group.add(line([a[i],b[i]],i%10?0x9a8aff:0x8beade,.6));for(const [p,c] of [[a[i],0x6df4dc],[b[i],0xcba0ff]]){const node=sphere(.044,c);node.position.copy(p);group.add(node);}}
    animate=t=>{group.rotation.y=t*.24;group.rotation.z=.14;};
  } else if(id==='butterfly') {
    const wings=[];
    for(const sign of [-1,1]) {
      const data=particleData(low?700:1700,(i,r)=>{const a=r()*Math.PI,rad=.25+.75*Math.sqrt(r());const width=Math.sin(a)*(1.1+.3*Math.cos(a*2));return [sign*(.07+width*rad),Math.cos(a)*.85+.15,Math.sin(a*3)*rad*.12];},0x8655eb,0xffb2ef);
      const wing=cloud(data.positions,data.colors,3.7);group.add(wing);wings.push(wing);points.push(wing);
      group.add(line([vector(0,.45),vector(sign*.13,.73),vector(sign*.26,.78)],0xffcaec,.8));
    }
    const body=sphere(.07,0xf2dcff);body.scale.y=5.5;group.add(body);
    animate=t=>{wings[0].rotation.y=Math.sin(t*3)*.6;wings[1].rotation.y=-Math.sin(t*3)*.6;};
  } else if(id==='flower') {
    for(let layer=0;layer<3;layer++)for(let petal=0;petal<8;petal++){
      const pts=[];for(let j=0;j<=80;j++){const a=j/80*TAU;pts.push(vector(Math.sin(a)*(.16+layer*.04),.18+(1-Math.cos(a))*(.35+layer*.11),Math.sin(a/2)*(.12+layer*.13)));}
      const l=line(pts,[0xffdc9e,0xff85bd,0xa28cff][layer],.8);l.rotation.z=petal/8*TAU+layer*.2;group.add(l);movers.push(l);
    }
    group.add(sphere(.12,0xffefc7));
    animate=t=>movers.forEach((m,i)=>{m.rotation.x=Math.sin(t*.8+i*.3)*.2;});
  } else if(id==='jellyfish') {
    const dome=new THREE.Mesh(new THREE.SphereGeometry(.68,32,16,0,TAU,0,Math.PI/2),new THREE.MeshBasicMaterial({color:0x7edfff,transparent:true,opacity:.18,side:THREE.DoubleSide}));group.add(dome);
    for(let i=0;i<12;i++){const curve=[];for(let j=0;j<26;j++){const a=j/25*Math.PI/2;curve.push(vector(Math.sin(a)*.68,Math.cos(a)*.68,0));}const rib=line(curve,0xb8a0ff,.65);rib.rotation.y=i/12*TAU;group.add(rib);}
    const rim=ring(.68,0xb4f5ff,.8);rim.rotation.x=Math.PI/2;group.add(rim);
    for(let i=0;i<16;i++){const tentacle=line(Array.from({length:35},()=>vector(0,0)),i%2?0xbba0ff:0x67dfff,.65);tentacle.userData.index=i;group.add(tentacle);movers.push(tentacle);}
    animate=t=>{dome.scale.y=1+Math.sin(t*1.8)*.08;movers.forEach((tentacle,i)=>{const a=i/16*TAU,arr=tentacle.geometry.attributes.position;for(let j=0;j<arr.count;j++){const f=j/(arr.count-1);arr.setXYZ(j,Math.cos(a)*.51+Math.sin(t*1.8+f*6+i)*f*.13,-f*(1.25+(i%3)*.15),Math.sin(a)*.51+Math.cos(t+f*5)*f*.1);}arr.needsUpdate=true;});};
  } else if(id==='portal') {
    for(let i=0;i<5;i++){const r=ring(.65+i*.13,[0xb69dff,0x7ceaf5,0xf3ccff][i%3],.8);group.add(r);movers.push(r);}
    const d=particleData(count,(i,r)=>{const a=r()*TAU,rad=.60+r()*.65;return [Math.cos(a)*rad,Math.sin(a)*rad,(r()-.5)*.3];},0x81dfff,0xb77dff);
    const sparks=cloud(d.positions,d.colors,3.5);group.add(sparks);points.push(sparks);
    animate=t=>{sparks.rotation.z=-t*.25;movers.forEach((m,i)=>{m.rotation.x=Math.sin(t*.35+i)*.4;m.rotation.y=Math.cos(t*.4+i)*.35;});};
  } else if(id==='atom') {
    const rand=random(8);for(let i=0;i<12;i++){const p=sphere(.105,i%2?0x82dfff:0xb7a0ff);p.position.set((rand()-.5)*.3,(rand()-.5)*.3,(rand()-.5)*.3);group.add(p);}
    for(let i=0;i<3;i++){const orbit=new THREE.Group();orbit.rotation.z=i/3*Math.PI;orbit.rotation.y=.5;const path=ring(1.12,0x75cbff,.5);path.scale.y=.43;orbit.add(path);const electron=sphere(.065,0xe3f7ff);orbit.add(electron);group.add(orbit);movers.push(electron);}
    animate=t=>movers.forEach((m,i)=>m.position.set(Math.cos(t*1.6+i*2)*1.12,Math.sin(t*1.6+i*2)*1.12*.43,0));
  } else if(id==='wave') {
    const width=low?36:64, positions=[],colors=[];
    for(let x=0;x<width;x++)for(let z=0;z<width;z++){positions.push((x/(width-1)-.5)*2.7,0,(z/(width-1)-.5)*2.7);colors.push(...colorAt(0x5bdcd4,0xb8a2ff,x/width).toArray());}
    const water=cloud(positions,colors,3);group.add(water);points.push(water);group.rotation.x=.35;
    animate=(t,energy)=>{const p=water.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,Math.sin(x*3+t)*Math.cos(z*3-t*.7)*(.14+energy*.1));}p.needsUpdate=true;};
  } else if(id==='heart') {
    const d=particleData(count,(i,r)=>{const a=r()*TAU,fill=Math.sqrt(r());return [(16*Math.sin(a)**3)/16*fill,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16*fill,(r()-.5)*.4*Math.sin(a)**2];},0xffa6c6,0xff467e);
    const heart=cloud(d.positions,d.colors,4);group.add(heart);points.push(heart);
    animate=t=>{const pulse=1+Math.pow(Math.max(0,Math.sin(t*3)),8)*.1;heart.scale.setScalar(pulse);};
  } else throw new Error('Unknown effect: '+id);

  const materials=[];
  group.traverse(o=>{if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!materials.some(x=>x.material===m))materials.push({material:m,opacity:m.opacity??1,color:m.color?.clone(),noTint:o.userData.noTint});}}});
  const originalRotation=group.rotation.clone();
  return {
    group,materials,originalRotation,
    update(time,energy=1){animate(time,energy);},
    setQuality(lowQuality){for(const p of points){p.geometry.setDrawRange(0,Math.floor(p.geometry.attributes.position.count*(lowQuality ? 0.48 : 1)));}},
    setAppearance(opacity,palette='original') {
      const tint=palette==='aurora'?new THREE.Color(0x83ffce):palette==='sunset'?new THREE.Color(0xffa478):palette==='ice'?new THREE.Color(0x9bdaff):new THREE.Color(0xffffff);
      for(const {material:m,opacity:base,color,noTint} of materials){
        if(m.uniforms?.uOpacity){m.uniforms.uOpacity.value=opacity;m.uniforms.uTint.value.copy(tint);}
        else if(!noTint){m.transparent=true;m.opacity=base*opacity;if(color)m.color.copy(color).multiply(tint);}
      }
    },
    dispose(){const geometries=new Set();group.traverse(o=>{if(o.geometry)geometries.add(o.geometry);});geometries.forEach(g=>g.dispose());materials.forEach(({material})=>material.dispose());}
  };
}
