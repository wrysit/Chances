
import * as THREE from 'https://esm.sh/three@0.170.0';
const $=s=>document.querySelector(s);
const mobileQuery=matchMedia('(max-width: 700px)');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x090a0d);scene.fog=new THREE.FogExp2(0x090a0d,.035);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.045,70);camera.rotation.order='YXZ';camera.position.set(0,1.62,.95);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;document.body.appendChild(renderer.domElement);
const mats={};
function mat(name,color,rough=.8,metal=0){return mats[name] ||= new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal})}
function box(name,x,y,z,w,h,d,material,opts={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.name=name;m.position.set(x,y,z);m.castShadow=opts.cast!==false;m.receiveShadow=true;scene.add(m);return m}
function cyl(name,x,y,z,r1,r2,h,material,seg=24){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material);m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function sphere(name,x,y,z,r,material){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),material);m.name=name;m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m}
function texture(base,grain,scale=256){const c=document.createElement('canvas');c.width=c.height=scale;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,scale,scale);for(let i=0;i<scale*scale/3;i++){const v=Math.random()*grain;g.fillStyle=Math.random()>.5?'rgba(255,255,255,'+(v/255*.22)+')':'rgba(0,0,0,'+(v/255*.25)+')';const x=Math.random()*scale,y=Math.random()*scale;g.fillRect(x,y,Math.random()*2+.3,Math.random()*2+.3)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
function textured(base,grain,rx,ry){const t=texture(base,grain);t.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:t,roughness:.92})}
const plaster=textured('#77736b',34,3,2), ceiling=textured('#5b5953',28,3,2), carpet=textured('#292a28',42,5,4), wood=textured('#49392d',28,3,1), cheapWood=textured('#302b26',36,2,1), mattress=textured('#55514b',35,2,2), duvet=textured('#34383a',38,3,2), wallDark=mat('wall-dark',0x34332f,.96), trim=mat('trim',0x292825,.8), black=mat('black',0x090b0d,.45), plastic=mat('plastic',0x17191a,.5), metal=mat('metal',0x343536,.32,.72), glass=new THREE.MeshStandardMaterial({color:0x090d11,roughness:.12,metalness:.4}), screenMat=new THREE.MeshBasicMaterial({color:0x6b8b9a}), paper=mat('paper',0xaaa59a,.95), fabric=mat('fabric',0x242526,1), skin=mat('dust',0x746b5e,1);
// Poly Haven CC0 PBR plaster maps. Load at 1K-equivalent browser-friendly 2K source;
// texture dimensions are capped for mobile by renderer pixel ratio and adaptive quality.
const pbrLoader=new THREE.TextureLoader();
function loadPBRSet(asset, material, repeatX, repeatY, tint=0xffffff, normalStrength=.32){
  const root='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/'+asset+'/'+asset+'_';
  const load=suffix=>new Promise(resolve=>pbrLoader.load(root+suffix+'_2k.jpg',t=>{
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);
    t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());resolve(t);
  },undefined,()=>resolve(null)));
  Promise.all([load('diff'),load('nor_gl'),load('rough')]).then(([color,normal,rough])=>{
    if(color){color.colorSpace=THREE.SRGBColorSpace;material.map=color;material.color.set(tint)}
    if(normal){material.normalMap=normal;material.normalScale.set(normalStrength,normalStrength)}
    if(rough)material.roughnessMap=rough;
    material.needsUpdate=true;
  });
}
// CC0 Poly Haven PBR sets: worn plaster, aged carpet and modest wood flooring.
loadPBRSet('plastered_wall_04',plaster,3.2,2.2,0xffffff,.28);
loadPBRSet('dirty_carpet',carpet,7,6,0x8a887d,.2);
loadPBRSet('wood_floor',wood,2.2,1.2,0xaaa19a,.2);
loadPBRSet('wood_floor',cheapWood,2.5,1.5,0x77716a,.16);


const room={w:5.7,d:5.2,h:2.85};
box('carpet-floor',0,-.12,0,room.w,.24,room.d,carpet);
box('back-wall',0,room.h/2,-room.d/2,room.w,room.h,.16,plaster);
box('left-wall',-room.w/2,room.h/2,0,.16,room.h,room.d,plaster);
box('right-wall',room.w/2,room.h/2,0,.16,room.h,room.d,plaster);
box('front-wall',0,room.h/2,room.d/2,room.w,room.h,.16,plaster);
box('ceiling',0,room.h,0,room.w,.14,room.d,ceiling);
for(const [x,z,w,d] of [[0,-2.53,5.7,.06],[-2.53,0,.06,5.2],[2.53,0,.06,5.2],[0,2.53,5.7,.06]])box('skirting',x,.09,z,w,.18,d,trim,{cast:false});
// stained plaster, seams and lived-in imperfections
for(let i=0;i<24;i++){const x=(Math.random()-.5)*4.9,y=.25+Math.random()*2.3;const stain=new THREE.Mesh(new THREE.PlaneGeometry(.04+Math.random()*.22,.03+Math.random()*.18),new THREE.MeshBasicMaterial({color:0x35342e,transparent:true,opacity:.08+Math.random()*.08,depthWrite:false}));stain.position.set(x,y,-2.407);scene.add(stain)}
// bed on floor, low cheap frame and rumpled bedding
box('bed-base',-1.35,.19,-1.53,1.75,.28,2.15,mat('bedbase',0x292724,.95));
box('mattress',-1.35,.39,-1.53,1.82,.25,2.22,mattress);
box('sheet',-1.35,.535,-1.53,1.78,.045,2.16,mat('sheet',0x77736a,.95));
box('duvet',-1.32,.64,-1.12,1.83,.22,1.32,duvet);
const pillow=box('pillow',-1.35,.66,-2.28,.72,.18,.48,mat('pillow',0x77746e,.96));pillow.rotation.z=-.08;
const blanket=box('crumpled-blanket',-1.2,.78,-.95,1.12,.1,.62,mat('blanket',0x242a2d,.98));blanket.rotation.z=.035;
for(let i=0;i<5;i++){const fold=box('fabric-fold',-1.85+i*.28,.77,-1.15+Math.sin(i)*.12,.035,.035,.88,mat('fold',0x44484a,1),{cast:false});fold.rotation.z=(i-2)*.03}
// desk at back wall
box('desk-top',.72,.79,-2.00,2.25,.09,.88,wood);
box('desk-front-apron',.72,.66,-1.55,2.1,.17,.08,cheapWood);
for(const x of [-.18,1.62]){box('desk-leg',x,.36,-2.00,.075,.72,.76,cheapWood);box('foot',x,.035,-2.00,.24,.05,.78,black)}
box('drawer',-.12,.52,-1.99,.48,.25,.62,cheapWood);box('drawer-front',-.12,.52,-1.66,.43,.2,.025,wood);sphere('drawer-knob',-.12,.52,-1.63,.025,metal);
// monitor, stand, PC tower
box('monitor-body',.68,1.38,-2.29,1.02,.62,.10,black);box('monitor-bezel',.68,1.38,-2.23,.97,.57,.018,plastic);box('monitor-glass',.68,1.39,-2.217,.91,.51,.008,glass);
box('monitor-neck',.68,1.03,-2.27,.08,.19,.09,metal);box('monitor-foot',.68,.87,-2.26,.38,.03,.24,metal);
const screenGlow=new THREE.MeshBasicMaterial({color:0x17222a});box('screen-reflection',.68,1.39,-2.208,.87,.48,.003,screenGlow,{cast:false});
box('tower',1.55,1.08,-2.02,.31,.53,.48,plastic);box('tower-front',1.55,1.08,-1.77,.27,.47,.018,black);box('tower-glass',1.55,1.10,-1.756,.20,.34,.01,mat('tower-glass',0x10171a,.25,.25));for(let i=0;i<3;i++)sphere('pc-led',1.48+i*.055,.87,-1.74,.01,mat('led'+i,0x477b82,.3));
box('keyboard',.68,.86,-1.88,.66,.035,.22,black);for(let i=0;i<12;i++)for(let j=0;j<3;j++)box('key',.39+i*.052,.882,-1.96+j*.065,.037,.009,.042,mat('keymat',0x3d3d3b,.8),{cast:false});
box('mouse',1.18,.87,-1.83,.12,.04,.17,black);box('mousepad',1.18,.85,-1.83,.34,.018,.28,fabric);
// Right-wall shelving, storage and deliberately untidy books.
for(const y of [.62,1.35,2.08]){box('shelf-board',2.48,y,-.15,.48,.07,3.65,wood);for(const z of [-1.85,-.65,.55,1.75])box('shelf-bracket',2.67,y-.10,z,.08,.20,.08,trim)}
for(let i=0;i<18;i++){const z=-1.78+(i%6)*.55,y=.88+Math.floor(i/6)*.72;const book=box('shelf-book',2.43,y,z,.22,.30,.10,mat('book'+i,[0x42352f,0x343d40,0x5a493b,0x353333][i%4],.9));book.rotation.z=(Math.random()-.5)*.08}
for(const z of [-1.1,.85,1.55]){box('storage-box',2.45,.93,z,.32,.38,.42,cheapWood);box('box-lid',2.45,1.13,z,.34,.035,.44,wood)}
// chair, worn fabric and steel legs
cyl('chair-post',.68,.43,-.98,.045,.045,.48,metal);box('chair-seat',.68,.65,-.98,.48,.11,.46,mat('chair-seat',0x242322,.98));box('chair-back',.68,1.03,-1.18,.47,.72,.11,mat('chair-back',0x202020,.98));for(const x of [.49,.87]){box('chair-arm',x,.86,-1.00,.055,.05,.34,plastic);cyl('chair-leg',x,.12,-.98,.022,.022,.22,metal)}for(let i=0;i<5;i++){const a=i*Math.PI*2/5;cyl('chair-wheel',.68+Math.cos(a)*.21,.055,-.98+Math.sin(a)*.2,.035,.035,.05,black)}
// desk clutter: cans, cables, notes, cup, old phone
cyl('drink-can',-.10,.98,-1.86,.045,.045,.18,mat('can',0x4a4a46,.28,.7));cyl('can-rim',-.10,1.075,-1.86,.041,.041,.01,metal);
cyl('mug',1.30,.93,-1.94,.06,.055,.12,mat('mug',0x34312d,.25));const handle=new THREE.Mesh(new THREE.TorusGeometry(.038,.01,8,18),mat('handle',0x34312d));handle.position.set(1.36,.94,-1.94);scene.add(handle);
box('notebook',-.02,.86,-2.10,.25,.025,.18,paper).rotation.y=-.12;box('phone',.24,.87,-1.98,.085,.018,.15,black);
for(let i=0;i<3;i++){const cable=new THREE.Mesh(new THREE.TorusGeometry(.09+i*.018,.006,5,28,Math.PI*1.6),black);cable.rotation.x=Math.PI/2;cable.position.set(1.42,.87,-2.05+i*.035);scene.add(cable)}
// window on left wall, grim glass, frame, rainy streaks
box('window-frame',-2.755,1.72,-.75,.035,1.22,1.52,trim);box('window-glass',-2.728,1.72,-.75,.018,1.1,1.4,mat('window-glass',0x18232a,.22,.2));box('window-mid-v',-2.71,1.72,-.75,.045,1.14,.035,trim);box('window-mid-h',-2.71,1.72,-.75,.045,.035,1.43,trim);
for(let i=0;i<18;i++){const drop=box('rain-streak',-2.696,1.25+Math.random()*.9,-1.38+Math.random()*1.25,.004,.08+Math.random()*.22,.003,mat('rain',0x6c7d83,.15,.15),{cast:false});drop.rotation.x=(Math.random()-.5)*.08}
// door and handle
// Door moved to the front wall; the right wall remains dedicated to shelving.
box('door',1.62,1.12,2.49,.94,2.2,.055,mat('door',0x39332b,.88));
box('door-panel',1.62,1.15,2.455,.64,1.65,.018,wood);
box('door-trim-left',1.12,1.12,2.49,.075,2.32,.10,trim);
box('door-trim-right',2.12,1.12,2.49,.075,2.32,.10,trim);
box('door-trim-top',1.62,2.28,2.49,1.08,.08,.10,trim);
sphere('door-knob',1.98,1.05,2.43,.045,metal);
// light fixture and switch
box('ceiling-rose',.15,2.79,-.15,.24,.04,.24,whiteMat());cyl('lamp-stem',.15,2.70,-.15,.025,.025,.16,metal);const shade=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.16,32,1,true),mat('lampshade',0x4b4539,.7));shade.position.set(.15,2.60,-.15);scene.add(shade);const bulb=sphere('bulb',.15,2.52,-.15,.07,mat('bulb',0xffd7a0,.25));bulb.material.emissive.set(0xffb45f);bulb.material.emissiveIntensity=1.4;
const ceilingLight=new THREE.PointLight(0xffd2a0,45,10,1.8);ceilingLight.position.set(.15,2.48,-.15);ceilingLight.castShadow=true;ceilingLight.shadow.mapSize.set(1024,1024);scene.add(ceilingLight);
const monitorLight=new THREE.PointLight(0x6b9caf,2.2,2.7,2);monitorLight.position.set(.9,1.45,-1.95);scene.add(monitorLight);
const windowLight=new THREE.PointLight(0x33495c,1.1,3,2);windowLight.position.set(-2.15,1.8,-.7);scene.add(windowLight);
function whiteMat(){return mat('white',0xe2dfd4,.6)}
// Switch mounted flush on the front wall beside the door.
box('switch-plate',.78,1.22,2.49,.13,.18,.035,whiteMat());
const switchLever=box('switch-lever',.78,1.22,2.465,.055,.085,.018,metal);switchLever.rotation.z=.25;
// skirting chips and scattered floor clothes
for(let i=0;i<7;i++){const shirt=box('clothes-on-floor',-2.0+Math.random()*.8,.015,-.2+Math.random()*.8,.35,.025,.28,mat('cloth'+i,i%2?0x292b2c:0x38312d,.99));shirt.rotation.y=Math.random()*2;shirt.rotation.z=(Math.random()-.5)*.2}
box('shoe-left',.15,.07,.65,.27,.12,.12,mat('shoe',0x17191b,.98)).rotation.y=-.25;box('shoe-right',.42,.07,.58,.27,.12,.12,mat('shoe2',0x302c28,.98)).rotation.y=.3;
// subtle room dust in the light
const dustGeo=new THREE.BufferGeometry(),dustCount=110,dustPos=new Float32Array(dustCount*3);for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*4.7;dustPos[i*3+1]=Math.random()*2.5;dustPos[i*3+2]=(Math.random()-.5)*4.2}dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xe0c7a4,size:.008,transparent:true,opacity:.045,depthWrite:false,sizeAttenuation:true}));scene.add(dust);
const roomAmbient=new THREE.HemisphereLight(0x8b929b,0x1a1714,.24);scene.add(roomAmbient);const lampBounce=new THREE.PointLight(0xd99b68,3.8,5.5,2);lampBounce.position.set(.15,2.28,-.15);scene.add(lampBounce);const deskFill=new THREE.PointLight(0x8ca2a8,1.2,2.8,2);deskFill.position.set(.65,1.55,-1.72);scene.add(deskFill);
// Warm, volumetric-looking light shaft and translucent haze (mobile-friendly approximation).
const beamMaterial=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
const shaft=new THREE.Mesh(new THREE.ConeGeometry(.78,2.25,40,1,true),beamMaterial(0xffc58b,.026));shaft.position.set(.15,1.43,-.15);shaft.rotation.x=Math.PI;scene.add(shaft);
const shaftCore=new THREE.Mesh(new THREE.ConeGeometry(.34,1.9,32,1,true),beamMaterial(0xffd5a6,.018));shaftCore.position.set(.15,1.58,-.15);shaftCore.rotation.x=Math.PI;scene.add(shaftCore);
const haze=new THREE.Mesh(new THREE.CylinderGeometry(.72,.48,1.8,40,1,true),beamMaterial(0xb68c6a,.012));haze.position.set(.15,1.62,-.15);scene.add(haze);
const ambientMist=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0x9a765c,transparent:true,opacity:.028,depthWrite:false}));ambientMist.scale.set(2.4,.75,2.7);ambientMist.position.set(.1,1.05,-.1);scene.add(ambientMist);const smokeVolumes=[];for(let i=0;i<5;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:0xb99a7e,transparent:true,opacity:.035,depthWrite:false,side:THREE.DoubleSide}));puff.scale.set(.55+Math.random()*.35,.12+Math.random()*.08,.48+Math.random()*.3);puff.position.set(.15+(Math.random()-.5)*1.35,1.65+Math.random()*.45,-.15+(Math.random()-.5)*1.2);scene.add(puff);smokeVolumes.push({mesh:puff,phase:Math.random()*Math.PI*2,base:puff.position.clone()})}
shade.material=new THREE.MeshPhysicalMaterial({color:0x4b4539,roughness:.62,thickness:.18,transmission:.12,attenuationColor:new THREE.Color(0x9b6540),attenuationDistance:.4});
// Planar reflection puddle on the floor.
import('https://esm.sh/three@0.170.0/examples/jsm/objects/Reflector.js').then(({Reflector})=>{const puddle=new Reflector(new THREE.CircleGeometry(.42,48),{clipBias:.002,textureWidth:512,textureHeight:512,color:0x5b5148});puddle.rotation.x=-Math.PI/2;puddle.position.set(.45,.006,.95);scene.add(puddle)}).catch(()=>{});
// Ambient occlusion, motion persistence and cinematic color grade.
import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/EffectComposer.js').then(async({EffectComposer})=>{
 const [{RenderPass},{SSAOPass},{AfterimagePass},{ShaderPass}]=await Promise.all([
 import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/RenderPass.js'),
 import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/SSAOPass.js'),
 import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/AfterimagePass.js'),
 import('https://esm.sh/three@0.170.0/examples/jsm/postprocessing/ShaderPass.js')]);
 const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
 const ao=new SSAOPass(scene,camera,Math.min(800,innerWidth),Math.min(450,innerHeight));ao.kernelRadius=9;ao.maxDistance=.14;composer.addPass(ao);
 // Restrained temporal persistence; avoids duplicate lamp trails on mobile.
 const afterimage=new AfterimagePass(.045);composer.addPass(afterimage);
 const grade=new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(vec3(l),c.rgb,.88);c.rgb=(c.rgb-.5)*1.08+.5;c.r+=.012;c.b-=.008;gl_FragColor=c;}'});composer.addPass(grade);window.__chancesComposer=composer;
}).catch(()=>{});
// HDRI environment map for physically based reflections and ambient illumination.
import('https://esm.sh/three@0.170.0/examples/jsm/loaders/RGBELoader.js').then(({RGBELoader})=>{const pmrem=new THREE.PMREMGenerator(renderer);new RGBELoader().setDataType(THREE.HalfFloatType).load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/kloppenheim_02/kloppenheim_02_2k.hdr',tex=>{const env=pmrem.fromEquirectangular(tex);scene.environment=env.texture;scene.environmentIntensity=.18;tex.dispose();pmrem.dispose()},undefined,()=>{})}).catch(()=>{});

let lightOn=true;function setLight(v){lightOn=v;ceilingLight.intensity=v?45:0;lampBounce.intensity=v?3.8:0;deskFill.intensity=v?1.2:.2;roomAmbient.intensity=v?.24:.12;bulb.material.emissiveIntensity=v?1.4:0;switchLever.rotation.z=v?.25:-.25;$('#blackout').style.opacity=v?0:.09;scene.fog.density=v?.024:.018;smokeVolumes.forEach(p=>p.mesh.material.opacity=v?.038:.006);ambientMist.material.opacity=v?.03:.008;$('#status').textContent=v?'BEDROOM // NIGHT':'BEDROOM // LIGHTS OFF';}
let started=false,keys={},yaw=0,pitch=0,velocity=new THREE.Vector3(),bob=0,stepClock=0,near=null;let pcMode=false,seatTransition=null,preSeat=null;function easeInOut(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}function moveCameraTo(target,duration,done){seatTransition={from:camera.position.clone(),to:target.position.clone(),fromYaw:yaw,fromPitch:pitch,toYaw:target.yaw,toPitch:target.pitch,start:performance.now(),duration,done};}
const solidZones=[
  {minX:-2.42,maxX:-.28,minZ:-2.72,maxZ:-.25}, // low bed and bedding
  {minX:-.52,maxX:1.92,minZ:-2.52,maxZ:-1.48}, // desk and PC
  {minX:.38,maxX:1.02,minZ:-1.42,maxZ:-.68} // chair
];
function blocked(x,z){
  const r=.23;
  if(x < -2.30+r || x > 2.30-r || z < -2.30+r || z > 2.30-r) return true;
  // Clear 1.05m approach to the front-wall door.
  if(x>.98&&x<2.25&&z>1.85) return false;
  return solidZones.some(a=>x+r>a.minX&&x-r<a.maxX&&z+r>a.minZ&&z-r<a.maxZ);
}
const ray=new THREE.Raycaster();const pcProxy=box('pc-interact-proxy',1.55,1.08,-2.02,.43,.62,.60,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),{cast:false});
const bedProxy=box('bed-interact-proxy',-1.35,.62,-1.53,1.9,.55,2.25,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),{cast:false});
const interactables=[{obj:switchLever,label:'USE',action:()=>{setLight(!lightOn);clickSound()}},{obj:pcProxy,label:'USE',action:()=>openPC()},{obj:bedProxy,label:'USE',action:()=>sleepToNextDay()},{obj:box('door-interact-proxy',1.62,1.12,2.43,1.02,2.2,.20,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),{cast:false}),label:'USE',action:()=>showHint('THE DOOR STAYS CLOSED FOR NOW')}];
function openPC(){if(pcMode)return;pcMode=true;preSeat={position:camera.position.clone(),yaw,pitch};$('#hud').style.opacity=0;$('#mobile').style.opacity=0;$('#pcOverlay').style.display='block';$('#pcWindow').style.display='none';document.querySelectorAll('.app-screen').forEach(x=>x.classList.remove('active'));moveCameraTo({position:new THREE.Vector3(.68,1.16,-.78),yaw:0,pitch:-.035},1.35,()=>{});}
function closePC(){if(!pcMode)return;$('#pcOverlay').style.display='none';$('#pcWindow').style.display='none';const back=preSeat||{position:new THREE.Vector3(0,1.62,.95),yaw:0,pitch:0};moveCameraTo({position:back.position,yaw:back.yaw,pitch:back.pitch},.9,()=>{pcMode=false;preSeat=null;$('#hud').style.opacity=1;$('#mobile').style.opacity=1});}
$('#pcClose').addEventListener('click',closePC);
function openApp(name){const titles={wallet:'Wallet — CHANCES Financial',casino:'Lucky Room — Night Table',markets:'CoinDesk — Paper Exchange',files:'File Explorer',recycle:'Recycle Bin'};document.querySelectorAll('.app-screen').forEach(x=>x.classList.remove('active'));const app=$('#app-'+name);if(app)app.classList.add('active');$('#pcWindowTitle').textContent=titles[name]||'CHANCES OS';$('#pcWindow').style.display='block';}
document.querySelectorAll('[data-app]').forEach(b=>b.addEventListener('click',()=>openApp(b.dataset.app)));
let walletBalance=248.60,casinoBalance=1250,portfolioValue=1482.35;
$('#walletAdd').addEventListener('click',()=>{walletBalance+=10;$('#walletBalance').textContent='£'+walletBalance.toFixed(2);$('#walletNote').textContent='£10 demo credit added to this fictional wallet.'});
$('#walletHistory').addEventListener('click',()=>{$('#walletNote').textContent='Statement: 4 recent transactions · account ending 0402 · demo data.'});
document.querySelectorAll('[data-roll]').forEach(b=>b.addEventListener('click',()=>{const stake=Math.max(10,Math.min(250,Math.floor(Number($('#casinoStake').value)||10)));if(stake>casinoBalance){$('#casinoResult').textContent='Not enough demo credits.';return}casinoBalance-=stake;const roll=2+Math.floor(Math.random()*11),high=roll>=8,won=(b.dataset.roll==='high')===high;if(won)casinoBalance+=stake*2;$('#casinoBalance').textContent=casinoBalance.toLocaleString('en-GB');$('#casinoResult').textContent='You rolled '+roll+'. '+(won?'You won '+(stake*2)+' demo credits.':'You lost '+stake+' demo credits.')}));
function paperOrder(side){const amount=Math.max(1,Math.min(500,Number($('#tradeAmount').value)||1));portfolioValue+=side==='buy'?-amount*.002:amount*.001;$('#portfolioValue').textContent='£'+portfolioValue.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});$('#tradeNote').textContent=side.toUpperCase()+' '+$('#tradeAsset').value+' · £'+amount.toFixed(2)+' · simulated order filled. No real funds moved.'}
$('#paperBuy').addEventListener('click',()=>paperOrder('buy'));$('#paperSell').addEventListener('click',()=>paperOrder('sell'));
let dayCount=1;
let dayCount=1;function sleepToNextDay(){dayCount++;$('#status').textContent='DAY '+dayCount+' // NIGHT';$('#clock').textContent='03:00 AM';$('#blackout').style.opacity=1;setTimeout(()=>{$('#blackout').style.opacity=0;showHint('YOU WAKE UP. STILL 3:00 AM.')},1200);clickSound()}
const audioCtx=(()=>{try{return new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}})();
function clickSound(){if(!audioCtx)return;const t=audioCtx.currentTime;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='square';o.frequency.setValueAtTime(1150,t);o.frequency.exponentialRampToValueAtTime(260,t+.035);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.055);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.06)}
function showHint(s){$('#hint').textContent=s;$('#hint').style.opacity=1;clearTimeout(showHint.t);showHint.t=setTimeout(()=>$('#hint').style.opacity=0,1400)}
function start(){if(started)return;if(matchMedia('(orientation:portrait)').matches){showHint('ROTATE YOUR PHONE TO LANDSCAPE');return}started=true;$('#intro').style.opacity=0;setTimeout(()=>$('#intro').style.display='none',550);$('#hud').style.opacity=1;audioCtx?.resume();setLight(true);try{screen.orientation?.lock?.('landscape').catch(()=>{})}catch(e){}}
$('#start').addEventListener('click',start);
// Mobile-only twin-stick controls: left virtual joystick, right drag-to-look, dedicated actions.
const stickBase=$('#stickBase'),stick=$('#stick'),lookZone=$('#lookZone');
let stickPointer=null,lookPointer=null,stickVector={x:0,y:0},lastLook={x:0,y:0};
function resetStick(){stickPointer=null;stickVector={x:0,y:0};keys.w=keys.a=keys.s=keys.d=false;stick.style.transform='translate(0px,0px)';}
stickBase.addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;stickBase.setPointerCapture(e.pointerId);updateStick(e)});
stickBase.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer){e.preventDefault();updateStick(e)}});
function updateStick(e){const r=stickBase.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=42,len=Math.hypot(dx,dy)||1,scale=Math.min(1,max/len),x=dx*scale,y=dy*scale;stickVector={x:x/max,y:y/max};stick.style.transform=`translate(${x}px,${y}px)`;keys.w=stickVector.y<-.18;keys.s=stickVector.y>.18;keys.a=stickVector.x<-.18;keys.d=stickVector.x>.18}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>stickBase.addEventListener(ev,resetStick));
lookZone.addEventListener('pointerdown',e=>{if(!started)return;lookPointer=e.pointerId;lastLook={x:e.clientX,y:e.clientY};lookStart={x:e.clientX,y:e.clientY};lookZone.setPointerCapture(e.pointerId);e.preventDefault()});
lookZone.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;const dx=e.clientX-lastLook.x,dy=e.clientY-lastLook.y;lastLook={x:e.clientX,y:e.clientY};yaw-=dx*.0042;pitch=Math.max(-1.35,Math.min(1.35,pitch-dy*.0035));e.preventDefault()});
lookZone.addEventListener('pointerup',e=>{if(lookPointer!==e.pointerId)return;if(lookStart&&Math.hypot(e.clientX-lookStart.x,e.clientY-lookStart.y)<13&&near)near.action();lookPointer=null;lookStart=null});
['pointercancel','lostpointercapture'].forEach(ev=>lookZone.addEventListener(ev,()=>{lookPointer=null;lookStart=null}));
let stickFadeTimer;function wakeStick(){stickBase.classList.remove('dimmed');clearTimeout(stickFadeTimer);stickFadeTimer=setTimeout(()=>stickBase.classList.add('dimmed'),5000)}
['pointerdown','pointermove'].forEach(ev=>stickBase.addEventListener(ev,wakeStick));wakeStick();
let lookStart=null;
document.querySelectorAll('.mbtn[data-k]').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});

let last=performance.now();function animate(now){const dt=Math.min((now-last)/1000,.04);last=now;if(seatTransition){const t=Math.min(1,(now-seatTransition.start)/(seatTransition.duration*1000)),e=easeInOut(t);camera.position.lerpVectors(seatTransition.from,seatTransition.to,e);yaw=seatTransition.fromYaw+(seatTransition.toYaw-seatTransition.fromYaw)*e;pitch=seatTransition.fromPitch+(seatTransition.toPitch-seatTransition.fromPitch)*e;if(t>=1){const done=seatTransition.done;seatTransition=null;done?.()}}camera.rotation.set(pitch,yaw,0,'YXZ');if(pcMode){renderer.render(scene,camera);requestAnimationFrame(animate);return}const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let move=new THREE.Vector3();if(keys.w)move.add(forward);if(keys.s)move.sub(forward);if(keys.d)move.add(right);if(keys.a)move.sub(right);const moving=move.lengthSq()>0;if(moving){move.normalize();const speed=2.25;velocity.lerp(move.multiplyScalar(speed),1-Math.exp(-dt*12));bob+=dt*(keys.shift?12:8);stepClock+=dt;if(stepClock>(keys.shift?.34:.48)){stepClock=0}}else velocity.lerp(new THREE.Vector3(),1-Math.exp(-dt*9));const next=camera.position.clone().addScaledVector(velocity,dt);
const tryX=camera.position.x+velocity.x*dt,tryZ=camera.position.z+velocity.z*dt;
if(!blocked(tryX,camera.position.z))next.x=tryX;else velocity.x=0;
if(!blocked(next.x,tryZ))next.z=tryZ;else velocity.z=0;
camera.position.x=next.x;camera.position.z=next.z;camera.position.y=1.62+(moving?Math.sin(bob)*.018:0);
ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects(interactables.map(x=>x.obj),false);near=null;if(hits.length&&hits[0].distance<2.2){near=interactables.find(x=>x.obj===hits[0].object)||null}if(near){$('#hint').textContent='TAP TO USE';$('#hint').style.opacity=1}else $('#hint').style.opacity=0;
dust.rotation.y+=dt*.003;for(const p of smokeVolumes){p.mesh.position.x=p.base.x+Math.sin(now*.00012+p.phase)*.12;p.mesh.position.y=p.base.y+Math.sin(now*.00018+p.phase)*.045;p.mesh.position.z=p.base.z+Math.cos(now*.0001+p.phase)*.1;}
const beamPulse=.82+Math.sin(now*.00045)*.10;
shaft.material.opacity=lightOn?.026*beamPulse:0;
shaftCore.material.opacity=lightOn?.018*beamPulse:0;
haze.material.opacity=lightOn?.012*beamPulse:0;
ambientMist.material.opacity=lightOn?.018:0;if(window.__chancesComposer)window.__chancesComposer.render();else renderer.render(scene,camera);requestAnimationFrame(animate)}
requestAnimationFrame(animate);
function resizeGame(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));if(window.__chancesComposer)window.__chancesComposer.setSize(innerWidth,innerHeight)}
addEventListener('resize',resizeGame);addEventListener('orientationchange',()=>setTimeout(resizeGame,220));
