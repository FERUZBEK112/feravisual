// Stable scene IDs are shared by the gallery, URLs, favourites and gesture selection.
export const CATALOG = [
  {id:'galaxy', category:'cosmos', color:'#ad8bff', icon:'galaxy', names:['Galaktika','Галактика','Galaxy'], descriptions:['Minglab yulduzlar bitta kaftingizda.','Тысячи звёзд на вашей ладони.','Thousands of stars in your palm.']},
  {id:'solar', category:'cosmos', color:'#ffc36e', icon:'solar', names:['Quyosh tizimi','Солнечная система','Solar system'], descriptions:['Quyosh va sakkiz sayyoraning orbitalari.','Солнце и орбиты восьми планет.','The Sun and eight orbiting planets.']},
  {id:'saturn', category:'cosmos', color:'#f5c9a2', icon:'saturn', names:['Saturn','Сатурн','Saturn'], descriptions:['Halqalar, yo‘ldoshlar va yulduz changi.','Кольца, спутники и звёздная пыль.','Rings, moons and stardust.']},
  {id:'blackhole', category:'cosmos', color:'#ff8c5b', icon:'blackhole', names:['Qora tuynuk','Чёрная дыра','Black hole'], descriptions:['Yorqin disk markazidagi qorong‘ilik.','Темнота в центре светящегося диска.','Darkness inside a luminous accretion disk.']},
  {id:'dna', category:'nature', color:'#64e9d5', icon:'dna', names:['DNK spirali','Спираль ДНК','DNA helix'], descriptions:['Aylanadigan qo‘sh spiral.','Вращающаяся двойная спираль.','A rotating double helix.']},
  {id:'butterfly', category:'nature', color:'#d893ff', icon:'butterfly', names:['Kapalak','Бабочка','Butterfly'], descriptions:['Nurdan yaralgan jonli qanotlar.','Живые крылья, сотканные из света.','Living wings woven from light.']},
  {id:'flower', category:'nature', color:'#ff8bbd', icon:'flower', names:['Kosmik gul','Космический цветок','Cosmic bloom'], descriptions:['Cheksiz ochiladigan nurli gul.','Светящийся цветок в движении.','A luminous flower unfolding in motion.']},
  {id:'jellyfish', category:'nature', color:'#67dfff', icon:'jellyfish', names:['Meduza','Медуза','Jellyfish'], descriptions:['Havoda suzuvchi yorqin meduza.','Светящаяся медуза парит в воздухе.','A glowing jellyfish floating in space.']},
  {id:'portal', category:'energy', color:'#b2a0ff', icon:'portal', names:['Portal','Портал','Portal'], descriptions:['Aylanma halqalar va energiya uchqunlari.','Вращающиеся кольца и искры энергии.','Spinning rings and sparks of energy.']},
  {id:'atom', category:'energy', color:'#6bd9ff', icon:'atom', names:['Atom','Атом','Atom'], descriptions:['Yadro atrofidagi elektron raqsi.','Танец электронов вокруг ядра.','Electrons dancing around a nucleus.']},
  {id:'wave', category:'energy', color:'#72ead0', icon:'wave', names:['Nur to‘lqini','Световая волна','Light wave'], descriptions:['Zarrachalardan iborat harakatdagi okean.','Движущийся океан из частиц.','An ocean of particles in motion.']},
  {id:'heart', category:'energy', color:'#ff729e', icon:'heart', names:['Yurak','Сердце','Heartbeat'], descriptions:['Minglab zarrachalarning yurak urishi.','Сердцебиение из тысяч частиц.','A heartbeat made of thousands of particles.']},
  ...['Tetraedr|Тетраэдр|Tetrahedron','Kub|Куб|Cube','Piramida|Пирамида|Pyramid','Oktaedr|Октаэдр|Octahedron','Ikosaedr|Икосаэдр|Icosahedron','Prizma|Призма|Prism','Shar|Шар|Sphere'].map((names,i)=>({id:['1','2','3','4','5','two','fist'][i],category:'shapes',color:['#35ff9a','#22e0ff','#ffd93a','#ff9a2e','#ff6a3d','#ff4fa0','#cfd8ff'][i],icon:'shape',names:names.split('|'),descriptions:['FeraVisual klassik neon shakli.','Классическая неоновая фигура FeraVisual.','An original FeraVisual neon shape.']}))
];
export const BY_ID = Object.assign(Object.create(null), Object.fromEntries(CATALOG.map(scene => [scene.id,scene])));
export const CATEGORIES = ['all','cosmos','nature','energy','shapes','favorites'];
export const PALETTES = ['original','aurora','sunset','ice'];
export const languageIndex = lang => Math.max(0,['uz','ru','en'].indexOf(lang));
export function sceneName(id,lang='uz') { return BY_ID[id]?.names[languageIndex(lang)] || ''; }
export function sceneDescription(id,lang='uz') { return BY_ID[id]?.descriptions[languageIndex(lang)] || ''; }
export function filterScenes(category, favorites=[]) {
  return CATALOG.filter(s => category === 'all' || (category === 'favorites' ? favorites.includes(s.id) : s.category === category));
}
export function sceneForGesture(category,gesture) {
  const keys=['1','2','3','4','5','two','fist'], index=keys.indexOf(gesture);
  if(index<0) return null;
  if(category === 'shapes') return gesture;
  const scenes=filterScenes(['cosmos','nature','energy'].includes(category)?category:'cosmos');
  return scenes[index % scenes.length].id;
}
export function readSharedScene(search) {
  const params=new URLSearchParams(search);
  return {scene:BY_ID[params.get('scene')] ? params.get('scene') : 'galaxy',palette:PALETTES.includes(params.get('palette'))?params.get('palette'):'original'};
}
export function sceneIcon(id) {
  const paths = {
    galaxy:'<ellipse cx="32" cy="32" rx="26" ry="9" transform="rotate(-28 32 32)"/><ellipse cx="32" cy="32" rx="19" ry="18" transform="rotate(-28 32 32)"/><circle cx="32" cy="32" r="4"/>',
    solar:'<circle cx="32" cy="32" r="8"/><circle cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="28"/><circle cx="51" cy="32" r="3" fill="currentColor"/>',
    saturn:'<circle cx="32" cy="32" r="16"/><ellipse cx="32" cy="32" rx="30" ry="8" transform="rotate(-28 32 32)"/><path d="M21 24h22M18 32h27"/>',
    blackhole:'<circle cx="32" cy="32" r="11"/><ellipse cx="32" cy="32" rx="29" ry="10" transform="rotate(-20 32 32)"/><path d="M12 27a21 21 0 0 1 40 0M14 40a20 20 0 0 0 37-5"/>',
    dna:'<path d="M20 4c40 18-16 38 24 56M44 4C4 22 60 42 20 60M24 10h16M24 24h16M24 40h16M24 54h16"/>',
    butterfly:'<path d="M32 34C5-9-8 35 27 37 0 65 30 68 32 38c2 30 32 27 5-1C72 35 59-9 32 34ZM32 20v31M32 23l-7-9M32 23l7-9"/>',
    flower:'<ellipse cx="32" cy="32" rx="11" ry="27"/><ellipse cx="32" cy="32" rx="11" ry="27" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="11" ry="27" transform="rotate(120 32 32)"/>',
    jellyfish:'<path d="M10 29a22 22 0 0 1 44 0Q32 40 10 29ZM18 34c-8 10 8 12 0 25M27 37c-8 10 8 12 0 25M37 37c-8 10 8 12 0 25M47 34c-8 10 8 12 0 25"/>',
    portal:'<circle cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="17"/><path d="m32 3 4 9-4 9-4-9ZM32 61l4-9-4-9-4 9ZM3 32l9-4 9 4-9 4ZM61 32l-9-4-9 4 9 4Z"/>',
    atom:'<ellipse cx="32" cy="32" rx="28" ry="10"/><ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="4"/>',
    wave:'<path d="M3 22q12-20 29 0t29 0M3 32q12-20 29 0t29 0M3 42q12-20 29 0t29 0M3 52q12-20 29 0t29 0"/>',
    heart:'<path d="M32 54 9 32C-5 12 19-1 32 16 45-1 69 12 55 32Z"/><path d="m12 31 12 0 5-10 6 20 5-10h12"/>',
    shape:'<path d="m32 5 25 14v28L32 61 7 47V19ZM7 19l25 14 25-14M32 33v28M32 5v28"/>'
  };
  return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[BY_ID[id]?.icon]||paths.shape}</svg>`;
}
