
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { gearDefs as weaponDefinitions } from './weapons.js';
(()=>{

const mount=document.getElementById('game'),statusEl=document.getElementById('status');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x858985);scene.fog=new THREE.Fog(0x858985,85,150);
const camera=new THREE.PerspectiveCamera(78,innerWidth/innerHeight,.1,120);camera.position.set(0,1.7,12);camera.rotation.order='YXZ';camera.rotation.x=-.42;scene.add(camera);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f3ff,0x66705f,2.5));scene.add(new THREE.AmbientLight(0xffffff,.55));
const sun=new THREE.DirectionalLight(0xfff1d5,2.3);sun.position.set(-9,18,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(color,rough=.8)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const arenaGroup=new THREE.Group();scene.add(arenaGroup);
const colliders=[];
function block(x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;arenaGroup.add(m);return m}
function visibleBlock(x,y,z,w,h,d,color){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
  m.position.set(x,y,z);arenaGroup.add(m);return m;
}
function wall(x,z,w,d,h=3,color=0xc3b69b){block(x,h/2,z,w,h,d,color);colliders.push({x,z,w,d,h})}
let currentMap='industrial';
function spawnForMap(mapId){
  // Every arena is laid out around the player origin (0, 0).
  // Keeping one shared spawn anchor prevents spawning beyond map geometry.
  return {x:0,z:0};
}
function buildMap(mapId){
  currentMap=mapId;
  while(arenaGroup.children.length){
    const o=arenaGroup.children[0];
    arenaGroup.remove(o);
    if(o.geometry)o.geometry.dispose();
    if(o.material){
      if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());
      else o.material.dispose();
    }
  }
  colliders.length=0;
  const palettes={
    industrial:{sky:0x858985,floor:0x555b55,grid:0x8b927e,trim:0xd29b54},
    rooftop:{sky:0x88827a,floor:0x50545a,grid:0x9b927e,trim:0xe1b66d},
    warehouse:{sky:0x77736c,floor:0x514b43,grid:0x9c8060,trim:0xd0a36a}
  };
  const p=palettes[mapId]||palettes.industrial;
  scene.background.setHex(p.sky);
  scene.fog=new THREE.Fog(p.sky,85,150);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshBasicMaterial({color:p.floor,side:THREE.DoubleSide}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.08;floor.receiveShadow=true;arenaGroup.add(floor);
  const grid=new THREE.GridHelper(80,40,p.grid,0x777b70);grid.position.y=-.055;arenaGroup.add(grid);
  // Clear arena boundary walls make the playable space visible from spawn.
  wall(0,-22,46,1,5,0x454d50);wall(0,22,46,1,5,0x454d50);
  wall(-22,0,1,46,5,0x454d50);wall(22,0,1,46,5,0x454d50);
  // Painted floor lanes and spawn pads add strong visual landmarks.
  const stripeMat=new THREE.MeshStandardMaterial({color:p.trim,roughness:.9});
  for(const z of [-17,-8,0,8,17]){
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(34,.025,.12),stripeMat);
    stripe.position.set(0,-.035,z);arenaGroup.add(stripe);
  }
  const padMat=new THREE.MeshStandardMaterial({color:0x9b9b88,roughness:1});
  for(const x of [-16,16]){
    const pad=new THREE.Mesh(new THREE.BoxGeometry(4,.04,4),padMat);
    pad.position.set(x,-.025,0);arenaGroup.add(pad);
  }
  if(mapId==='industrial'){
    // Industrial Facility: heavy containers, machinery, tanks and overhead pipework.
    wall(-9,-8,6,2.2,2.8,0x98734f);wall(9,-8,6,2.2,2.8,0x98734f);
    wall(-9,8,6,2.2,2.8,0x98734f);wall(9,8,6,2.2,2.8,0x98734f);
    wall(-15,0,2.2,5,3.2,0x747d7b);wall(15,0,2.2,5,3.2,0x747d7b);
    for(let i=0;i<6;i++){
      const x=(i%3)*12-12,z=i<3?-15:15;
      const tank=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,4.5,16),mat(0x8a9690));
      tank.position.set(x,2.25,z);tank.castShadow=true;arenaGroup.add(tank);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,.22,16),mat(0xc2a36d));
      cap.position.set(x,4.55,z);arenaGroup.add(cap);
      colliders.push({x,z,w:2.5,d:2.5,h:4.5});
    }
    for(const x of [-18,-6,6,18]){
      const pipe=block(x,4.3,-2, .35,.35,34,0xb18b56);
      pipe.castShadow=true;
    }
    for(const x of [-20,20])for(const z of [-16,16])block(x,2.7,z,1,5.4,1,0x626b6b);
  }else if(mapId==='rooftop'){
    // Rooftop District: skyline blocks, HVAC units, safety rails and rooftop pads.
    for(const [x,z,w,d,h] of [[-16,-13,9,7,5],[16,-13,9,7,5],[-16,13,9,7,5],[16,13,9,7,5]]){
      block(x,h/2,z,w,h,d,0x626d79);
      block(x,h+.12,z,w+.3,.24,d+.3,0xb0a18a);
      colliders.push({x,z,w,d,h});
    }
    wall(-7,-7,7,1.1,2.4,0x8d969b);wall(7,7,7,1.1,2.4,0x8d969b);
    wall(-7,7,1.1,7,2.4,0x8d969b);wall(7,-7,1.1,7,2.4,0x8d969b);
    for(const [x,z] of [[-13,0],[13,0],[0,-13],[0,13]]){
      block(x,.8,z,4,1.6,3,0x4c5962);
      block(x,1.68,z,4.2,.16,3.2,0xc2b18c);
      colliders.push({x,z,w:4,d:3,h:1.6});
    }
    for(let i=-1;i<=1;i++){
      const vent=block(i*6,1.1,6,2.2,2.2,2.2,0x78868c);
      block(i*6,2.25,6,2.4,.18,2.4,0xb6a78e);
      colliders.push({x:i*6,z:6,w:2.2,d:2.2,h:2.2});
    }
  }else{
    // Abandoned Warehouse: tall shelving, crates, loading bays and support beams.
    wall(-10,-9,10,1,3,0x826548);wall(10,-9,10,1,3,0x826548);
    wall(-10,9,10,1,3,0x826548);wall(10,9,10,1,3,0x826548);
    for(let row=0;row<3;row++)for(let col=0;col<4;col++){
      const x=-15+col*10,z=-12+row*12;
      block(x,1.45,z,3.2,2.9,5.8,0x876744);
      block(x,3.0,z,3.5,.18,6.1,0xb08a5c);
      colliders.push({x,z,w:3.2,d:5.8,h:2.9});
      for(const level of [1.0,2.0])block(x,level,z-2.96,3.2,.09,.12,0xd1ae78);
    }
    wall(0,0,5,1.2,1.8,0x9b7a54);wall(0,4,1.2,5,1.8,0x9b7a54);
    for(const x of [-20,20])for(const z of [-18,0,18])block(x,2.5,z,.8,5,.8,0x71695d);
    for(const x of [-15,15]){
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(3,.18,1),new THREE.MeshBasicMaterial({color:0xffe7a3}));
      lamp.position.set(x,4.8,0);arenaGroup.add(lamp);
    }
    // A complete enclosed warehouse shell guarantees the player is inside the level.
    visibleBlock(-24,7,0,1,14,50,0x4a4036);
    visibleBlock(24,7,0,1,14,50,0x4a4036);
    visibleBlock(0,7,-24,50,14,1,0x4a4036);
    visibleBlock(0,7,24,50,14,1,0x4a4036);
    const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(48,48),new THREE.MeshBasicMaterial({color:0x343638,side:THREE.DoubleSide}));
    ceiling.rotation.x=Math.PI/2;ceiling.position.y=14.05;arenaGroup.add(ceiling);
    // Big shutter door straight ahead from the new spawn, with bright frame pieces.
    visibleBlock(0,4.2,-18,15,8.4,.5,0x697078);
    visibleBlock(0,8.65,-18,16,.35,.9,0xd3a15e);
    visibleBlock(-7.8,4.2,-18,.4,8.7,.9,0xd3a15e);
    visibleBlock(7.8,4.2,-18,.4,8.7,.9,0xd3a15e);
    visibleBlock(0,1.1,-17.7,7.5,2.1,.18,0x9a754d);
    colliders.push({x:0,z:-18,w:15,d:.7,h:8.4});
    // Shelving lines both sides of the spawn aisle.
    for(const side of [-1,1]){
      for(const z of [-8,-15]){
        const sx=side*8.5;
        visibleBlock(sx,2.3,z,3.4,4.6,.65,0x8c633e);
        visibleBlock(sx,4.65,z,3.8,.2,.9,0xd0a46c);
        for(const level of [1.2,2.3,3.4]){
          visibleBlock(sx,level,z-.48,3.4,.13,.25,0xc99c63);
        }
        colliders.push({x:sx,z,w:3.4,d:.65,h:4.6});
      }
      visibleBlock(side*4.5,1,-10,2.1,2,2.1,0x9a7047);
      visibleBlock(side*4.5,2.05,-10,2.2,.16,2.2,0xd0a46c);
      colliders.push({x:side*4.5,z:-10,w:2.1,d:2.1,h:2});
    }
    // Overhead crossbeams and bright strip lights make the warehouse read as an interior.
    for(const z of [-20,-12,-4,4,12,20]){
      visibleBlock(0,12.7,z,46,.35,.45,0x8b7965);
      const lightStrip=visibleBlock(0,13.25,z,5,.12,.8,0xffe5a8);
      lightStrip.material.color.setHex(0xffe5a8);
    }
  }
  // A bright spawn ring and an overhead entry frame make the arena unmistakable.
  const spawn=spawnForMap(mapId),gateZ=spawn.z-9;
  const spawnRing=new THREE.Mesh(
    new THREE.RingGeometry(1.5,1.9,48),
    new THREE.MeshBasicMaterial({color:p.trim,side:THREE.DoubleSide})
  );
  spawnRing.rotation.x=-Math.PI/2;
  spawnRing.position.set(spawn.x,-.025,spawn.z);
  arenaGroup.add(spawnRing);
  for(const side of [-1,1]){
    block(spawn.x+side*5.2,2.25,gateZ,.55,4.5,.55,p.trim);
  }
  block(spawn.x,4.5,gateZ,10.9,.55,.55,p.trim);
}
buildMap('industrial');
// Stylized held arcade launcher built from simple shapes; no realistic weapon model.
const handRig=new THREE.Group();camera.add(handRig);handRig.position.set(.42,-.38,-.8);
const gearDefs=weaponDefinitions;

const categoryNames=['PRIMARY','SECONDARY','UTILITY'];
const categoryIndices=[Array.from({length:12},(_,i)=>i),Array.from({length:12},(_,i)=>i+12),Array.from({length:12},(_,i)=>i+24)];
const selectedByCategory=[0,3,6];
let activeCategory=0,gear=0,lastShot=0,isFiring=false,sliding=false,slideTime=0,slideCooldown=0,slideDirX=0,slideDirZ=0;
const ammoState=gearDefs.map(g=>({mag:g.category===2?3:(g.rate<150?24:g.rate>650?6:g.rate>450?8:15),reserve:g.category===2?9:90}));let reloadUntil=0,reloadDuration=1150,sprintBlend=0;
let gearBuildToken=0;
const gltfLoader=new GLTFLoader();
const loadedGearModels=new Map();
function buildGear(){
const token=++gearBuildToken;
while(handRig.children.length)handRig.remove(handRig.children[0]);
const g=gearDefs[gear],dark=mat(0x394653,.55),light=mat(0xf4e7ce,.48);
const longBody=['ranger','magnum','longshot','anchor'].includes(g.model),wideBody=g.category===2;
const body=new THREE.Mesh(new THREE.BoxGeometry(wideBody?.38:.28,longBody?.19:.25,longBody?.88:wideBody?.58:.68),mat(g.color,.42));body.position.set(0,0,-.12);handRig.add(body);
const top=new THREE.Mesh(new THREE.BoxGeometry(.2,.1,.23),light);top.position.set(0,.15,-.05);handRig.add(top);
const nozzle=new THREE.Mesh(new THREE.CylinderGeometry(wideBody?.14:.095,wideBody?.16:.13,.28,12),dark);nozzle.rotation.x=Math.PI/2;nozzle.position.z=-.48;handRig.add(nozzle);
const grip=new THREE.Mesh(new THREE.BoxGeometry(.13,.25,.16),dark);grip.position.set(0,-.2,.03);grip.rotation.x=-.2;handRig.add(grip);
if(['cyclone','burst','tempest','pacer'].includes(g.model)){for(let i=0;i<3;i++){const tube=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.42,8),dark);tube.rotation.x=Math.PI/2;tube.position.set((i-1)*.1,.02,-.42);handRig.add(tube)}}
if(g.category===2){const tank=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),light);tank.position.set(0,.18,.12);handRig.add(tank)}
document.getElementById('slotLabel').textContent=(activeCategory+1)+' · '+g.role+' · '+(categoryIndices[activeCategory].indexOf(gear)+1)+'/12';
document.getElementById('weaponName').textContent=g.name;
document.getElementById('weaponInfo').textContent=(g.info||'Q / wheel to cycle')+' · Click to fire';
if(!gltfLoader)return;
const fileName=String(gear+1).padStart(2,'0')+'_'+g.name.toLowerCase().replace(/[^a-z0-9]+/g,'_')+'.glb';
const url='./models/'+fileName;
const installModel=(gltf)=>{
if(token!==gearBuildToken)return;
while(handRig.children.length)handRig.remove(handRig.children[0]);
const model=gltf.scene.clone(true);
model.updateMatrixWorld(true);
const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
const longest=Math.max(size.x,size.y,size.z)||1;
const scale=.92/longest;
model.scale.setScalar(scale);
model.position.set(-center.x*scale,-center.y*scale,-center.z*scale);
model.rotation.y=Math.PI;
model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
handRig.add(model);
};
if(loadedGearModels.has(url)){installModel(loadedGearModels.get(url));}
else gltfLoader.load(url,gltf=>{loadedGearModels.set(url,gltf);installModel(gltf);},undefined,error=>console.warn('Could not load arcade model:',url,error));
}
function ammoCapacity(slot){const g=gearDefs[slot];return g.category===2?3:(g.rate<150?24:g.rate>650?6:g.rate>450?8:15)}
function updateAmmo(){const a=ammoState[gear],el=document.getElementById('ammo');if(el)el.textContent=reloadUntil>performance.now()?'RELOADING':a.mag+' / '+a.reserve;}
function reload(){const a=ammoState[gear];if(reloadUntil>performance.now()||a.mag>=ammoCapacity(gear)||a.reserve<=0)return;reloadUntil=performance.now()+reloadDuration;updateAmmo();}
function selectCategory(n){activeCategory=n;gear=selectedByCategory[n];reloadUntil=0;buildGear();updateAmmo()}
function cycleWeapon(step=1){const list=categoryIndices[activeCategory],at=list.indexOf(gear);gear=list[(at+step+list.length)%list.length];selectedByCategory[activeCategory]=gear;reloadUntil=0;buildGear();updateAmmo()}
buildGear();
const initialSpawn=spawnForMap(currentMap);
const player={x:initialSpawn.x,z:initialSpawn.z,y:1.7,vx:0,vz:0,vy:0,yaw:0,pitch:currentMap==='warehouse'?-0.08:-.38,score:0,health:100};
const remotes=new Map(),projectiles=[],effects=[];let flashAlpha=0,peer=null,hostMode=false,conns=new Map(),keys={},locked=false,canJump=true;
function resetPlayerAtSpawn(mapId=currentMap){
  const spawn=spawnForMap(mapId);
  player.x=spawn.x;player.z=spawn.z;player.y=1.7;
  player.vx=player.vz=player.vy=0;player.yaw=0;player.pitch=mapId==='warehouse'?-0.08:-.38;
  camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
  camera.position.set(player.x,player.y,player.z);
}
function say(s){statusEl.textContent=s}
function updateHealth(){const value=Math.max(0,Math.min(100,player.health));const fill=document.getElementById('healthFill'),label=document.getElementById('health');if(fill)fill.style.width=value+'%';if(label)label.textContent=value;}
function counts(){document.getElementById('players').textContent=1+remotes.size;document.getElementById('score').textContent=player.score;document.getElementById('tags').textContent=player.score}
function sendAll(d){for(const c of conns.values())if(c.open)c.send(d)}
function relay(from,d){for(const [id,c] of conns)if(id!==from&&c.open)c.send(d)}
function addRemote(id,p){let obj=remotes.get(id);if(!obj){obj=new THREE.Group();const torso=new THREE.Mesh(new THREE.BoxGeometry(.65,1.1,.38),mat(0x4d8fca));torso.position.y=1;obj.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),mat(0xf0c9a6));head.position.y=1.72;obj.add(head);obj.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(obj);remotes.set(id,obj)}obj.position.set(p.x,0,p.z);obj.rotation.y=p.yaw||0;counts()}
function removeRemote(id){const o=remotes.get(id);if(o){scene.remove(o);remotes.delete(id);counts()}}
function setupConn(c,hostSide){c.on('open',()=>{conns.set(c.peer,c);if(hostSide){c.send({type:'welcome',p:{x:player.x,z:player.z,yaw:player.yaw}});for(const [id,o] of remotes)c.send({type:'state',id,p:{x:o.position.x,z:o.position.z,yaw:o.rotation.y}})}else say('Connected to room!');counts()});c.on('data',d=>{if(!d)return;if(d.type==='map'){buildMap(d.map);resetPlayerAtSpawn(d.map)}if(d.type==='state'){addRemote(c.peer,d.p);if(hostMode)relay(c.peer,d)}if(d.type==='shot'){spawnShot(d.p,d.gear,d.owner,false);if(hostMode)relay(c.peer,d)}if(d.type==='welcome'){addRemote(c.peer,d.p);say('Joined the arena!')}if(d.type==='leave')removeRemote(d.id)});c.on('close',()=>{conns.delete(c.peer);removeRemote(c.peer);say('A player disconnected')});c.on('error',()=>say('Connection issue — try again'))}
function makePeer(){if(!window.Peer){say('Multiplayer service did not load');return null}return new Peer()}
const hostBtn=document.getElementById('host'),joinBtn=document.getElementById('join'),copyBtn=document.getElementById('copy'),roomInput=document.getElementById('room');
let roomReady=false;
function setRoomBusy(busy){hostBtn.disabled=busy;joinBtn.disabled=busy;hostBtn.textContent=busy?'PLEASE WAIT…':'CREATE ROOM';}
function resetRoom(message){roomReady=false;setRoomBusy(false);if(peer){peer.destroy();peer=null}conns.clear();remotes.forEach(o=>scene.remove(o));remotes.clear();counts();say(message);}
hostBtn.onclick=()=>{
  resetRoom('Creating your room…');
  hostMode=true;setRoomBusy(true);roomInput.value='';
  peer=makePeer();if(!peer){setRoomBusy(false);return}
  peer.on('open',id=>{roomReady=true;setRoomBusy(false);roomInput.value=id;roomInput.select();say('ROOM READY — copy this code and send it to your friend. They enter it and press JOIN.')});
  peer.on('connection',c=>{setupConn(c,true);say('Friend connecting…');c.on('open',()=>say('FRIEND CONNECTED — choose a mode or start Practice Range.'))});
  peer.on('error',e=>{const reason=e.type==='unavailable-id'?'That room ID is already taken. Create another room.':e.type==='network'?'Network connection failed. Check your connection and try again.':'Room could not be created ('+e.type+'). Try again.';resetRoom(reason)});
};
joinBtn.onclick=()=>{
  const id=roomInput.value.trim();if(!id){say('Enter the room code your friend shared.');roomInput.focus();return}
  resetRoom('Connecting to '+id+'…');hostMode=false;setRoomBusy(true);
  peer=makePeer();if(!peer){setRoomBusy(false);return}
  peer.on('open',()=>{const c=peer.connect(id,{reliable:true});setupConn(c,false);let connected=false;c.on('open',()=>{connected=true;roomReady=true;setRoomBusy(false);say('JOINED ROOM — you are connected to the host.')});c.on('error',()=>{if(!connected)resetRoom('Could not join that room. Check the code and make sure the host is still in the room.')});setTimeout(()=>{if(!connected&&peer){resetRoom('No response from that room. Check the code and ask the host to recreate it.')}},10000)});
  peer.on('error',e=>resetRoom('Could not connect ('+e.type+'). Check the code and try again.'));
};
copyBtn.onclick=async()=>{
  const id=roomInput.value.trim();if(!id||!roomReady||!hostMode){say('Create a room first. The code appears here when the room is ready.');return}
  try{await navigator.clipboard.writeText(id);say('ROOM CODE COPIED — send it to your friend.')}
  catch{roomInput.focus();roomInput.select();say('Select and copy the room code shown in the box.')}
};
function spawnShot(pos,g,owner,send=true){
const def=gearDefs[g]||gearDefs[0];
const geo=def.model==='bounce'?new THREE.IcosahedronGeometry(def.radius,1):def.model==='goo'||def.model==='lobber'||def.model==='puff'?new THREE.SphereGeometry(def.radius,10,8):def.model==='flicker'?new THREE.BoxGeometry(def.radius*1.8,def.radius*1.8,def.radius*1.8):new THREE.SphereGeometry(def.radius,10,8);
const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:def.color,roughness:.35,emissive:def.color,emissiveIntensity:.22}));
mesh.position.set(pos.x,pos.y,pos.z);scene.add(mesh);
const dir=new THREE.Vector3(pos.dx,pos.dy,pos.dz).normalize(),velocity=dir.multiplyScalar(def.speed);
projectiles.push({mesh,velocity,life:2.5,owner,gear:g,bounces:0});
if(send)sendAll({type:'shot',p:pos,gear:g,owner});
}
function shoot(slot=gear){
const now=performance.now(),def=gearDefs[slot];if(reloadUntil>now)return;const ammo=ammoState[slot];if(ammo.mag<=0){say('Magazine empty — press R to reload');updateAmmo();return}if(now-lastShot<def.rate)return;lastShot=now;ammo.mag--;updateAmmo();
const dir=new THREE.Vector3();camera.getWorldDirection(dir);
const fireOne=()=>{const pos={x:camera.position.x+dir.x*.7,y:camera.position.y+dir.y*.7,z:camera.position.z+dir.z*.7,dx:dir.x+(Math.random()-.5)*def.spread,dy:dir.y+(Math.random()-.5)*def.spread,dz:dir.z+(Math.random()-.5)*def.spread};spawnShot(pos,slot,peer?peer.id:'local')};
if(def.burst){for(let i=0;i<def.burst;i++){const d=dir.clone().add(new THREE.Vector3((i-1)*.035,0,0));const pos={x:camera.position.x+d.x*.7,y:camera.position.y+d.y*.7,z:camera.position.z+d.z*.7,dx:d.x,dy:d.y,dz:d.z};spawnShot(pos,slot,peer?peer.id:'local')}}
else fireOne();
}
function triggerSpecial(p,def){
if(def.special==='smoke'){const cloud=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0x879391,transparent:true,opacity:.34,depthWrite:false}));cloud.position.copy(p.mesh.position);cloud.scale.setScalar(.3);scene.add(cloud);effects.push({mesh:cloud,life:4,max:4,kind:'smoke'});}
if(def.special==='flash'){flashAlpha=Math.max(flashAlpha,.72);}
if(def.special==='foam'){const cover=new THREE.Mesh(new THREE.BoxGeometry(2.8,1.7,.45),new THREE.MeshStandardMaterial({color:0xc4d6df,transparent:true,opacity:.82}));cover.position.copy(p.mesh.position);cover.position.y=.85;scene.add(cover);effects.push({mesh:cover,life:5,max:5,kind:'cover'});}
if(def.special==='suction'||def.special==='decoy'||def.special==='spring'){const pulse=new THREE.Mesh(new THREE.TorusGeometry(1.1,.08,8,24),new THREE.MeshBasicMaterial({color:def.color,transparent:true,opacity:.8}));pulse.rotation.x=Math.PI/2;pulse.position.copy(p.mesh.position);scene.add(pulse);effects.push({mesh:pulse,life:1.2,max:1.2,kind:'ring'});}
if(def.special==='shockwave'){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.7,.09,8,32),new THREE.MeshBasicMaterial({color:def.color,transparent:true,opacity:.85}));ring.rotation.x=Math.PI/2;ring.position.copy(p.mesh.position);scene.add(ring);effects.push({mesh:ring,life:.45,max:.45,kind:'ring'});for(const [id,target] of remotes){const dx=target.position.x-p.mesh.position.x,dz=target.position.z-p.mesh.position.z,dist=Math.hypot(dx,dz);if(dist<5&&dist>.01){target.position.x+=dx/dist*2.2;target.position.z+=dz/dist*2.2;}}const dx=player.x-p.mesh.position.x,dz=player.z-p.mesh.position.z,dist=Math.hypot(dx,dz);if(p.owner!==(peer?peer.id:'local')&&dist<5&&dist>.01){player.x+=dx/dist*2.2;player.z+=dz/dist*2.2;}}
}
function collides(x,z){const r=.42,feet=player.y-1.7;return colliders.some(c=>feet<c.h-.05&&Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.d/2+r)}
function movePlayer(dx,dz){
  // Substep fast movement so sprinting and sliding cannot tunnel through thin walls.
  const distance=Math.max(Math.abs(dx),Math.abs(dz));
  const steps=Math.max(1,Math.ceil(distance/.12));
  const sx=dx/steps,sz=dz/steps;
  for(let i=0;i<steps;i++){
    if(Math.abs(sx)>.00001){if(!collides(player.x+sx,player.z))player.x+=sx;else player.vx=0}
    if(Math.abs(sz)>.00001){if(!collides(player.x,player.z+sz))player.z+=sz;else player.vz=0}
  }
}
function applySelectedMap(){const mapId=document.getElementById('mapSelect').value;buildMap(mapId);resetPlayerAtSpawn(mapId);for(const p of projectiles)scene.remove(p.mesh);projectiles.length=0;}
function lock(){renderer.domElement.requestPointerLock?.()}
document.getElementById('play').onclick=()=>{applySelectedMap();document.getElementById('start').style.display='none';lock()};document.getElementById('mapSelect').onchange=()=>say('Selected map: '+document.getElementById('mapSelect').selectedOptions[0].text);document.getElementById('settingsBtn').onclick=()=>{const p=document.getElementById('settingsPanel');p.style.display=p.style.display==='none'?'block':'none'};document.querySelectorAll('.queueBtn').forEach(b=>b.onclick=()=>{const mode=b.dataset.mode;if(!peer){say('Create or join a party room first to queue with friends. Practice Range is available solo.');return}if(conns.size<1){say('Waiting in '+mode+' queue · Invite a friend with your room code');return}applySelectedMap();if(hostMode)sendAll({type:'map',map:currentMap});document.getElementById('start').style.display='none';say(mode+' match starting — party connected');lock()});document.getElementById('quality').onchange=e=>{renderer.setPixelRatio(Math.min(devicePixelRatio,e.target.value==='low'?1:e.target.value==='medium'?1.5:2))};
renderer.domElement.addEventListener('click',()=>{if(!locked)lock()});renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());renderer.domElement.addEventListener('mousedown',e=>{if(!locked)return;if(e.button===0)isFiring=true;if(e.button===2)shoot(selectedByCategory[1])});document.addEventListener('mouseup',e=>{if(e.button===0)isFiring=false});document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(!locked){isFiring=false;keys={};sliding=false;slideTime=0}});
document.addEventListener('mousemove',e=>{if(!locked)return;const sens=Number(document.getElementById('sens')?.value||1);player.yaw-=e.movementX*.0018*sens;player.pitch-=e.movementY*.0018*sens;player.pitch=Math.max(-1.2,Math.min(.12,player.pitch));camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0,'YXZ')});
addEventListener('keydown',e=>{if(!locked)return;if(['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyR'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(['Digit1','Digit2','Digit3'].includes(e.code))selectCategory(Number(e.code.slice(-1))-1);if(e.code==='KeyQ')cycleWeapon(1);if(e.code==='KeyR')reload();if(e.code==='Space'){if(sliding){player.vy=9.2;player.vx+=slideDirX*3;player.vz+=slideDirZ*3;sliding=false;slideTime=0;canJump=false}else if(canJump){const ledge=colliders.find(c=>c.h<=2.5&&player.y<=1.85&&Math.hypot(player.x-Math.max(c.x-c.w/2,Math.min(player.x,c.x+c.w/2)),player.z-Math.max(c.z-c.d/2,Math.min(player.z,c.z+c.d/2)))<1.2);if(ledge){player.y=ledge.h+1.72;player.vy=2.8;canJump=false}else{player.vy=7.2;canJump=false}}else{let best=null,bestDist=1.05;for(const c of colliders){const nx=Math.max(c.x-c.w/2,Math.min(player.x,c.x+c.w/2)),nz=Math.max(c.z-c.d/2,Math.min(player.z,c.z+c.d/2)),dx=player.x-nx,dz=player.z-nz,d=Math.hypot(dx,dz);if(d>0.01&&d<bestDist&&player.y-1.7<c.h+.5){best={dx,dz,d};bestDist=d}}if(best){player.vx=best.dx/best.d*7.5;player.vz=best.dz/best.d*7.5;player.vy=7.8;canJump=false;sliding=false}}}if((e.code==='ControlLeft'||e.code==='ControlRight')&&slideCooldown<=0&&!sliding){const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);let dx=-Math.sin(player.yaw)*f+Math.cos(player.yaw)*side,dz=-Math.cos(player.yaw)*f-Math.sin(player.yaw)*side;const len=Math.hypot(dx,dz);if(len<.01){dx=-Math.sin(player.yaw);dz=-Math.cos(player.yaw)}else{dx/=len;dz/=len}slideDirX=dx;slideDirZ=dz;sliding=true;slideTime=.62;slideCooldown=1.35}});
addEventListener('wheel',e=>{if(locked)cycleWeapon(e.deltaY>0?1:-1)},{passive:true});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{keys={};isFiring=false;sliding=false});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.025);if(reloadUntil&&performance.now()>=reloadUntil){const a=ammoState[gear],take=Math.min(ammoCapacity(gear)-a.mag,a.reserve);a.mag+=take;a.reserve-=take;reloadUntil=0;updateAmmo();say('Magazine reloaded')}const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);slideCooldown=Math.max(0,slideCooldown-dt);if(sliding){slideTime-=dt;if(slideTime<=0)sliding=false}let moveX=0,moveZ=0;if(sliding){moveX=slideDirX*15;moveZ=slideDirZ*15}else{let inputX=-Math.sin(player.yaw)*forward+Math.cos(player.yaw)*side,inputZ=-Math.cos(player.yaw)*forward-Math.sin(player.yaw)*side;const inputLen=Math.hypot(inputX,inputZ);if(inputLen>1){inputX/=inputLen;inputZ/=inputLen}const sprint=keys.ShiftLeft||keys.ShiftRight;const speed=sprint?10:7.5;moveX=inputX*speed;moveZ=inputZ*speed}const targetVX=moveX,targetVZ=moveZ;const accel=sliding?24:55;player.vx+=(targetVX-player.vx)*Math.min(1,accel*dt);player.vz+=(targetVZ-player.vz)*Math.min(1,accel*dt);if(!sliding&&forward===0&&side===0){const damping=Math.exp(-18*dt);player.vx*=damping;player.vz*=damping;if(Math.abs(player.vx)<.025)player.vx=0;if(Math.abs(player.vz)<.025)player.vz=0}if(isFiring)shoot(gear);movePlayer(player.vx*dt,player.vz*dt);player.vy-=18*dt;player.y+=player.vy*dt;if(player.vy<=0){for(const c of colliders){const inside=Math.abs(player.x-c.x)<c.w/2-.05&&Math.abs(player.z-c.z)<c.d/2-.05;if(inside&&player.y-1.7<c.h&&player.y-1.7>c.h-.65){player.y=c.h+1.7;player.vy=0;canJump=true;break}}}if(player.y<1.7){player.y=1.7;player.vy=0;canJump=true}camera.position.set(player.x,player.y-(sliding?.48:0),player.z);const sprinting=(keys.ShiftLeft||keys.ShiftRight)&&Math.abs(forward)+Math.abs(side)>0;sprintBlend+=(Number(sprinting)-sprintBlend)*Math.min(1,dt*9);const moveBob=Math.sin(performance.now()*.012)*.018*(Math.abs(forward)+Math.abs(side)>0?1:0);camera.fov+=(78+6*sprintBlend-camera.fov)*Math.min(1,dt*5);camera.updateProjectionMatrix();handRig.position.x=.42+Math.sin(performance.now()*.008)*(.012+sprintBlend*.018);handRig.position.y=(sliding?-.52:-.38)+moveBob-sprintBlend*.025;handRig.rotation.z=Math.sin(performance.now()*.009)*.012*sprintBlend;for(let i=projectiles.length-1;i>=0;i--){
const p=projectiles[i],def=gearDefs[p.gear];p.velocity.y-=def.gravity*dt;p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;
let remove=p.life<=0||Math.abs(p.mesh.position.x)>23||Math.abs(p.mesh.position.z)>23;
if(def.bounce>0&&p.mesh.position.y<.13&&p.bounces<3){p.mesh.position.y=.13;p.velocity.y=Math.abs(p.velocity.y)*def.bounce;p.velocity.x*=.82;p.velocity.z*=.82;p.bounces++}
if(p.owner===(peer?peer.id:'local')){for(const [id,target] of remotes){const targetPoint=target.position.clone().add(new THREE.Vector3(0,1,0));if(p.mesh.position.distanceTo(targetPoint)<.72){if(def.special)triggerSpecial(p,def);player.score++;document.getElementById('score').textContent=player.score;document.getElementById('tags').textContent=player.score;remove=true;say('Nice tag!');break}}}
if(p.owner!==(peer?peer.id:'local')){const dist=p.mesh.position.distanceTo(camera.position);if(dist<.85){if(def.special)triggerSpecial(p,def);player.health=Math.max(0,player.health-20);updateHealth();remove=true;if(player.health<=0){player.health=100;resetPlayerAtSpawn(currentMap);updateHealth();say('Respawned — health restored')}else say('Hit! Health: '+player.health)}}
if(remove){scene.remove(p.mesh);projectiles.splice(i,1)}
}if(performance.now()-lastSend>70){sendAll({type:'state',p:{x:player.x,z:player.z,yaw:player.yaw}});lastSend=performance.now()}renderer.render(scene,camera)}
const clock=new THREE.Clock();let lastSend=0;animate();counts();updateAmmo();updateHealth();
})();
