
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { gearDefs as weaponDefinitions } from './weapons.js?v=3';
(()=>{

const mount=document.getElementById('game'),statusEl=document.getElementById('status');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x858985);scene.fog=new THREE.Fog(0x858985,85,150);
const camera=new THREE.PerspectiveCamera(78,innerWidth/innerHeight,.1,500);camera.position.set(0,1.7,12);camera.rotation.order='YXZ';camera.rotation.x=-.12;scene.add(camera);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f3ff,0x66705f,2.5));scene.add(new THREE.AmbientLight(0xffffff,.55));
const sun=new THREE.DirectionalLight(0xfff1d5,2.3);sun.position.set(-9,18,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(color,rough=.8)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const arenaGroup=new THREE.Group();scene.add(arenaGroup);
const colliders=[];
function block(x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.8,transparent:false,opacity:1,depthWrite:true,depthTest:true}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;arenaGroup.add(m);return m}
function visibleBlock(x,y,z,w,h,d,color){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:false,opacity:1,depthWrite:true,depthTest:true}));
  m.position.set(x,y,z);arenaGroup.add(m);return m;
}
function wall(x,z,w,d,h=3,color=0xc3b69b){block(x,h/2,z,w,h,d,color);colliders.push({x,z,w,d,h})}
let currentMap='industrial';
function spawnForMap(mapId){return {x:0,z:0};}
function buildMap(mapId){
  const valid=['industrial','rooftop','warehouse'];currentMap=valid.includes(mapId)?mapId:'industrial';
  while(arenaGroup.children.length){const o=arenaGroup.children[0];arenaGroup.remove(o);if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}}
  colliders.length=0;
  const palettes={industrial:{sky:0x82949c,floor:0x515e63,wall:0x53636a,accent:0xd69a53},rooftop:{sky:0x8296b2,floor:0x505d70,wall:0x39485f,accent:0x57c6d5},warehouse:{sky:0x777f86,floor:0x55585a,wall:0x686b6d,accent:0xe0ad61}};
  const pal=palettes[currentMap];scene.background.setHex(pal.sky);scene.fog=new THREE.Fog(pal.sky,100,190);
  const solid=(x,y,z,w,h,d,color)=>{const material=new THREE.MeshStandardMaterial({color,roughness:.78,transparent:false,opacity:1,depthWrite:true,depthTest:true});const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.renderOrder=0;arenaGroup.add(m);return m;};
  const obstacle=(x,z,w,d,h,color=pal.wall)=>{solid(x,h/2,z,w,h,d,color);solid(x,h+.055,z,w+.12,.11,d+.12,pal.accent);colliders.push({x,z,w,d,h});};
  const wall=(x,z,w,d,h=6,color=pal.wall)=>{solid(x,h/2,z,w,h,d,color);colliders.push({x,z,w,d,h});};
  solid(0,-.45,0,120,.9,120,pal.floor);
  const grid=new THREE.GridHelper(120,60,0xe4c18a,0x87949a);grid.position.y=.012;arenaGroup.add(grid);
  wall(0,-58,120,2,7,pal.wall);wall(0,58,120,2,7,pal.wall);wall(-58,0,2,120,7,pal.wall);wall(58,0,2,120,7,pal.wall);
  for(const v of [-40,-20,20,40]){solid(v,.025,0,.13,.035,108,pal.accent);solid(0,.026,v,108,.035,.13,pal.accent);}
  const pad=new THREE.Mesh(new THREE.CylinderGeometry(7,7,.16,48),new THREE.MeshStandardMaterial({color:0x77868a,roughness:.65}));pad.position.y=.08;pad.receiveShadow=true;arenaGroup.add(pad);
  const ring=new THREE.Mesh(new THREE.RingGeometry(7.1,7.45,48),new THREE.MeshBasicMaterial({color:pal.accent,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.17;arenaGroup.add(ring);
  if(currentMap==='industrial'){
    obstacle(-39,-38,22,15,8,0x536c78);obstacle(39,-38,22,15,8,0x536c78);obstacle(-39,38,22,15,8,0x68777d);obstacle(39,38,22,15,8,0x68777d);
    obstacle(0,-43,18,7,5,0x66777c);obstacle(0,43,18,7,5,0x66777c);
    for(const [x,z] of [[-22,-18],[22,-18],[-22,18],[22,18],[-42,0],[42,0]])obstacle(x,z,7,6,2.1,0x879397);
    for(const x of [-48,-32,32,48]){solid(x,1.8,-4,.8,3.6,.8,0x3d5058);solid(x,3.7,-4,2.2,.25,2.2,0xe5b56f);}
    for(const z of [-27,27]){solid(-10,2.6,z,1,5,1,0x485a61);solid(10,2.6,z,1,5,1,0x485a61);solid(0,5.1,z,22,.35,.7,0x9aa5a4);}
    for(const x of [-51,51]){solid(x,3,0,.55,.55,72,0x9a744b);solid(x,3.35,0,.7,.12,72,0xe4bd76);}
  }else if(currentMap==='rooftop'){
    wall(0,-54,112,1.5,3,0x586a7e);wall(0,54,112,1.5,3,0x586a7e);wall(-54,0,1.5,112,3,0x586a7e);wall(54,0,1.5,112,3,0x586a7e);
    obstacle(-37,-34,18,16,7,0x38495f);obstacle(37,34,18,16,7,0x38495f);obstacle(37,-34,18,16,5.5,0x46586d);obstacle(-37,34,18,16,5.5,0x46586d);
    for(const [x,z] of [[-22,-20],[22,-20],[-22,20],[22,20],[-42,0],[42,0],[0,-39],[0,39]])obstacle(x,z,7,5,1.8,0x8794a1);
    for(const [x,z] of [[-12,-39],[12,-39],[-12,39],[12,39]]){solid(x,.65,z,2.4,1.3,2.4,0x303e50);solid(x,1.4,z,2.8,.2,2.8,0x67c9d4);}
    const h=new THREE.Mesh(new THREE.RingGeometry(10,10.35,48),new THREE.MeshBasicMaterial({color:0x67c9d4,side:THREE.DoubleSide}));h.rotation.x=-Math.PI/2;h.position.y=.035;arenaGroup.add(h);
    solid(0,.035,0,.5,.05,13,0xe8edf2);solid(0,.035,0,13,.05,.5,0xe8edf2);
    for(const x of [-49,49])for(const z of [-49,49]){solid(x,2,z,1,4,1,0x293a50);solid(x,4.1,z,3,.25,3,0x67c9d4);}
  }else{
    obstacle(-43,-38,20,14,7,0x666a6c);obstacle(43,-38,20,14,7,0x666a6c);obstacle(-43,38,20,14,7,0x666a6c);obstacle(43,38,20,14,7,0x666a6c);
    for(const x of [-30,-10,10,30])for(const z of [-27,0,27]){
      obstacle(x-3,z,.65,1,4.5,0x8a6545);obstacle(x+3,z,.65,1,4.5,0x8a6545);
      solid(x,2.1,z,6.5,.22,1.25,0xb58a58);solid(x,4.1,z,6.5,.22,1.25,0xb58a58);
      for(const dx of [-1.6,0,1.6])solid(x+dx,1.25,z,1.3,1.5,1.05,0x64747a);
    }
    for(const [x,z] of [[-19,-14],[19,-14],[-19,14],[19,14],[-5,-43],[5,43]])obstacle(x,z,5,5,2.2,0x8b755e);
    for(const x of [-50,-25,0,25,50]){solid(x,3,0,.65,6,.65,0x555b5e);solid(x,6.1,0,1.4,.25,1.4,0xd0a25f);}
    for(let x=-48;x<=48;x+=8)solid(x,.04,51,3,.04,.25,0xe3b66b);
    solid(0,7,-50,104,.35,.5,0x777f82);solid(0,7,50,104,.35,.5,0x777f82);
  }
}

buildMap('industrial');
// Stylized held arcade launcher built from simple shapes; no realistic weapon model.
const handRig=new THREE.Group();camera.add(handRig);handRig.position.set(.42,-.38,-.8);
const gearDefs=weaponDefinitions;

const categoryNames=['PRIMARY','SECONDARY','UTILITY'];
const categoryIndices=[[0,1,2],[3,4,5],[6,7,8]];
const selectedByCategory=[0,3,6];
let activeCategory=0,gear=0,lastShot=0,isFiring=false,sliding=false,slideTime=0,slideCooldown=0,slideDirX=0,slideDirZ=0;
const ammoState=gearDefs.map(g=>({mag:g.mag,reserve:g.reserve}));let reloadUntil=0,reloadDuration=1150,sprintBlend=0;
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
document.getElementById('slotLabel').textContent=(activeCategory+1)+' · '+g.role+' · '+(categoryIndices[activeCategory].indexOf(gear)+1)+'/3';
document.getElementById('weaponName').textContent=g.name;
document.getElementById('weaponInfo').textContent=(g.info||'Q / wheel to cycle')+' · Click to fire';
if(!gltfLoader)return;
const fileName=String(g.asset).padStart(2,'0')+'_'+g.model+'.glb';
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
function ammoCapacity(slot){return gearDefs[slot].mag}
function updateAmmo(){const a=ammoState[gear],el=document.getElementById('ammo');if(el)el.textContent=reloadUntil>performance.now()?'RELOADING':a.mag+' / '+a.reserve;}
function reload(){const a=ammoState[gear];if(reloadUntil>performance.now()||a.mag>=ammoCapacity(gear)||a.reserve<=0)return;reloadUntil=performance.now()+reloadDuration;updateAmmo();}
function selectCategory(n){activeCategory=n;gear=selectedByCategory[n];reloadUntil=0;buildGear();updateAmmo()}
function cycleWeapon(step=1){const list=categoryIndices[activeCategory],at=list.indexOf(gear);gear=list[(at+step+list.length)%list.length];selectedByCategory[activeCategory]=gear;reloadUntil=0;buildGear();updateAmmo()}
buildGear();
const initialSpawn=spawnForMap(currentMap);
const player={x:initialSpawn.x,z:initialSpawn.z,y:1.7,vx:0,vz:0,vy:0,yaw:0,pitch:-.16,score:0,health:100};
const remotes=new Map(),projectiles=[],effects=[];let flashAlpha=0,peer=null,hostMode=false,conns=new Map(),keys={},locked=false,canJump=true;
function resetPlayerAtSpawn(mapId=currentMap){
  const spawn=spawnForMap(mapId);
  player.x=spawn.x;player.z=spawn.z;player.y=1.7;
  player.vx=player.vz=player.vy=0;player.yaw=0;player.pitch=-.12;
  camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
  camera.position.set(player.x,player.y,player.z);
}
function say(s){statusEl.textContent=s}
function updateHealth(){const value=Math.max(0,Math.min(100,player.health));const fill=document.getElementById('healthFill'),label=document.getElementById('health');if(fill)fill.style.width=value+'%';if(label)label.textContent=value;}
function counts(){document.getElementById('players').textContent=1+remotes.size;document.getElementById('score').textContent=player.score;document.getElementById('tags').textContent=player.score}
function sendAll(d){for(const c of conns.values())if(c.open)c.send(d)}
function relay(from,d){for(const [id,c] of conns)if(id!==from&&c.open)c.send(d)}
const usernameInput=document.getElementById('username');
const savedName=(()=>{try{return localStorage.getItem('gunzfight_username')||''}catch{return ''}})();
if(usernameInput)usernameInput.value=savedName;
function getUsername(){const value=(usernameInput?.value||'').trim().replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,16);return value||'Player'+String(Math.floor(100+Math.random()*900));}
usernameInput?.addEventListener('change',()=>{try{localStorage.setItem('gunzfight_username',getUsername())}catch{};sendAll({type:'name',name:getUsername()})});
function makeNameTag(name){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='rgba(8,13,24,.82)';ctx.beginPath();ctx.roundRect(8,8,496,112,24);ctx.fill();ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.fillText(name||'Player',256,65,470);const texture=new THREE.CanvasTexture(canvas);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));sprite.scale.set(2.2,.55,1);sprite.position.y=2.65;return sprite;}
function makeBlockAvatar(id,name){const obj=new THREE.Group();const colors=[0x4d8fca,0xd77c56,0x8e78d4,0x55a88a,0xc1a34d,0x4b9aa8];const color=colors[Math.abs([...id].reduce((a,ch)=>a+ch.charCodeAt(0),0))%colors.length];const skin=0xf0c9a6;const torso=new THREE.Mesh(new THREE.BoxGeometry(.76,.86,.4),mat(color));torso.position.y=1.38;obj.add(torso);const belt=new THREE.Mesh(new THREE.BoxGeometry(.78,.13,.42),mat(0x26364b));belt.position.y=.98;obj.add(belt);const head=new THREE.Mesh(new THREE.BoxGeometry(.62,.62,.62),mat(skin));head.position.y=2.12;obj.add(head);const hair=new THREE.Mesh(new THREE.BoxGeometry(.64,.16,.65),mat(0x30313b));hair.position.set(0,2.44,-.015);obj.add(hair);const eyeMat=mat(0x202630);for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.BoxGeometry(.055,.07,.025),eyeMat);eye.position.set(side*.13,2.15,.325);obj.add(eye);}const arms=[],legs=[];for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.51,1.78,0);const armMesh=new THREE.Mesh(new THREE.BoxGeometry(.27,.72,.32),mat(color));armMesh.position.y=-.34;arm.add(armMesh);obj.add(arm);arms.push(arm);const leg=new THREE.Group();leg.position.set(side*.2,.98,0);const legMesh=new THREE.Mesh(new THREE.BoxGeometry(.32,.78,.36),mat(0x303d58));legMesh.position.y=-.39;leg.add(legMesh);obj.add(leg);legs.push(leg);}obj.add(makeNameTag(name));obj.userData.limbs={arms,legs};obj.userData.walkPhase=0;obj.userData.lastX=0;obj.userData.lastZ=0;obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return obj;}
function addRemote(id,p){let obj=remotes.get(id);if(!obj){obj=makeBlockAvatar(id,p.name||'Player');obj.position.set(p.x,0,p.z);obj.userData.targetX=p.x;obj.userData.targetZ=p.z;obj.userData.targetYaw=p.yaw||0;obj.userData.lastX=p.x;obj.userData.lastZ=p.z;scene.add(obj);remotes.set(id,obj)}else if(p.name&&obj.userData.playerName!==p.name){const old=obj.children.find(o=>o.isSprite);if(old){obj.remove(old);old.material.map?.dispose();old.material.dispose()}obj.add(makeNameTag(p.name));}obj.userData.playerName=p.name||obj.userData.playerName||'Player';obj.userData.targetX=Number(p.x)||0;obj.userData.targetZ=Number(p.z)||0;obj.userData.targetYaw=Number(p.yaw)||0;obj.userData.lastPacketAt=performance.now();counts()}
function applyIncomingHit(d){if(d.target!==peer?.id)return;player.health=Math.max(0,player.health-(d.damage||20));updateHealth();if(player.health<=0){player.health=100;resetPlayerAtSpawn(currentMap);updateHealth();say('You were tagged by '+(d.attacker||'another player')+' — respawned')}else say('Tagged by '+(d.attacker||'another player')+' · Health: '+player.health)}
function removeRemote(id){const o=remotes.get(id);if(o){scene.remove(o);remotes.delete(id);counts()}}
function setupConn(c,hostSide){c.on('open',()=>{conns.set(c.peer,c);if(hostSide){c.send({type:'welcome',p:{x:player.x,z:player.z,yaw:player.yaw,name:getUsername()}});for(const [id,o] of remotes)c.send({type:'state',id,p:{x:o.position.x,z:o.position.z,yaw:o.rotation.y,name:o.userData.playerName||'Player'}})}else say('Connected to room!');counts()});c.on('data',d=>{if(!d)return;if(d.type==='map'){buildMap(d.map);resetPlayerAtSpawn(d.map)}if(d.type==='state'){addRemote(c.peer,d.p);if(hostMode)relay(c.peer,d)}if(d.type==='name'){const o=remotes.get(c.peer);if(o){const p={x:o.position.x,z:o.position.z,yaw:o.rotation.y,name:d.name};addRemote(c.peer,p)}if(hostMode)relay(c.peer,d)}if(d.type==='shot'){spawnShot(d.p,d.gear,d.owner,false);if(hostMode)relay(c.peer,d)}if(d.type==='hit'){applyIncomingHit(d);if(hostMode)relay(c.peer,d)}if(d.type==='welcome'){addRemote(c.peer,d.p);say('Joined the arena!')}if(d.type==='leave')removeRemote(d.id)});c.on('close',()=>{conns.delete(c.peer);removeRemote(c.peer);say('A player disconnected')});c.on('error',()=>say('Connection issue — try again'))}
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
 const at=p.mesh.position.clone();at.y=Math.max(.15,at.y);
 if(def.special==='smoke'){
   const cloud=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),new THREE.MeshBasicMaterial({color:0x9aa8ad,transparent:true,opacity:.25,depthWrite:false}));
   cloud.position.copy(at);cloud.scale.setScalar(1.2);scene.add(cloud);effects.push({mesh:cloud,life:5,max:5,kind:'smoke'});say('SMOKE POD deployed');
 }
 if(def.special==='foam'){
   const cover=new THREE.Mesh(new THREE.BoxGeometry(4.2,2.1,.42),new THREE.MeshStandardMaterial({color:0xb9e6ed,roughness:.48,transparent:true,opacity:.92}));
   cover.position.copy(at);cover.position.y=1.05;cover.rotation.y=Math.atan2(p.velocity.x,p.velocity.z);cover.castShadow=true;cover.receiveShadow=true;scene.add(cover);
   const collider={x:at.x,z:at.z,w:4.2,d:.55,h:2.1};colliders.push(collider);effects.push({mesh:cover,life:8,max:8,kind:'foam',collider});say('FOAM WALL deployed');
 }
 if(def.special==='shockwave'){
   const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.12,10,40),new THREE.MeshBasicMaterial({color:def.color,transparent:true,opacity:.9}));
   ring.rotation.x=Math.PI/2;ring.position.copy(at);ring.position.y=.16;scene.add(ring);effects.push({mesh:ring,life:.8,max:.8,kind:'shockwave'});
   for(const target of remotes.values()){const dx=target.position.x-at.x,dz=target.position.z-at.z,dist=Math.hypot(dx,dz);if(dist<8&&dist>.01){target.position.x+=dx/dist*3.5;target.position.z+=dz/dist*3.5;}}
   const dx=player.x-at.x,dz=player.z-at.z,dist=Math.hypot(dx,dz);if(p.owner!==(peer?peer.id:'local')&&dist<8&&dist>.01){player.x+=dx/dist*3.5;player.z+=dz/dist*3.5;}
   say('SHOCKWAVE released');
 }
}
function updateEffects(dt){
 for(let i=effects.length-1;i>=0;i--){
   const e=effects[i];e.life-=dt;const t=Math.max(0,e.life/e.max);
   if(e.kind==='smoke'){e.mesh.scale.setScalar(1.2+(1-t)*2.3);e.mesh.material.opacity=.25*t;}
   if(e.kind==='shockwave'){const scale=1+(1-t)*6;e.mesh.scale.set(scale,scale,scale);e.mesh.material.opacity=.9*t;}
   if(e.kind==='foam')e.mesh.material.opacity=.92*Math.min(1,t*3);
   if(e.life<=0){scene.remove(e.mesh);if(e.collider){const n=colliders.indexOf(e.collider);if(n>=0)colliders.splice(n,1);}e.mesh.geometry.dispose();if(e.mesh.material)e.mesh.material.dispose();effects.splice(i,1);}
 }
}
function collides(x,z){const r=.42,feet=player.y-1.7;return colliders.some(c=>feet<c.h-.05&&Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.d/2+r)}
function projectileHitsMap(p){return colliders.some(c=>p.mesh.position.y<c.h&&Math.abs(p.mesh.position.x-c.x)<c.w/2+.18&&Math.abs(p.mesh.position.z-c.z)<c.d/2+.18)}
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
document.getElementById('play').onclick=()=>{applySelectedMap();document.getElementById('start').style.display='none';lock()};document.getElementById('mapSelect').onchange=()=>{const label=document.getElementById('mapSelect').selectedOptions[0].text;document.getElementById('mapPreviewLabel').textContent=label;say('Selected map: '+label)};document.getElementById('settingsBtn').onclick=()=>{const p=document.getElementById('settingsPanel');p.style.display=p.style.display==='none'?'block':'none'};document.querySelectorAll('.queueBtn').forEach(b=>b.onclick=()=>{const mode=b.dataset.mode;if(!peer){say('Create or join a party room first to queue with friends. Practice Range is available solo.');return}if(conns.size<1){say('Waiting in '+mode+' queue · Invite a friend with your room code');return}applySelectedMap();if(hostMode)sendAll({type:'map',map:currentMap});document.getElementById('start').style.display='none';say(mode+' match starting — party connected');lock()});document.getElementById('quality').onchange=e=>{renderer.setPixelRatio(Math.min(devicePixelRatio,e.target.value==='low'?1:e.target.value==='medium'?1.5:2))};
renderer.domElement.addEventListener('click',()=>{if(!locked)lock()});renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());renderer.domElement.addEventListener('mousedown',e=>{if(!locked)return;if(e.button===0)isFiring=true;if(e.button===2)shoot(selectedByCategory[1])});document.addEventListener('mouseup',e=>{if(e.button===0)isFiring=false});document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(!locked){isFiring=false;keys={};sliding=false;slideTime=0}});
document.addEventListener('mousemove',e=>{if(!locked)return;const sens=Number(document.getElementById('sens')?.value||1);player.yaw-=e.movementX*.0018*sens;player.pitch-=e.movementY*.0018*sens;player.pitch=Math.max(-1.2,Math.min(1.2,player.pitch));camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0,'YXZ')});
addEventListener('keydown',e=>{if(!locked)return;if(['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyR'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(['Digit1','Digit2','Digit3'].includes(e.code))selectCategory(Number(e.code.slice(-1))-1);if(e.code==='KeyQ')cycleWeapon(1);if(e.code==='KeyR')reload();if(e.code==='Space'){if(sliding){player.vy=9.2;player.vx+=slideDirX*3;player.vz+=slideDirZ*3;sliding=false;slideTime=0;canJump=false}else if(canJump){const ledge=colliders.find(c=>c.h<=2.5&&player.y<=1.85&&Math.hypot(player.x-Math.max(c.x-c.w/2,Math.min(player.x,c.x+c.w/2)),player.z-Math.max(c.z-c.d/2,Math.min(player.z,c.z+c.d/2)))<1.2);if(ledge){player.y=ledge.h+1.72;player.vy=2.8;canJump=false}else{player.vy=7.2;canJump=false}}else{let best=null,bestDist=1.05;for(const c of colliders){const nx=Math.max(c.x-c.w/2,Math.min(player.x,c.x+c.w/2)),nz=Math.max(c.z-c.d/2,Math.min(player.z,c.z+c.d/2)),dx=player.x-nx,dz=player.z-nz,d=Math.hypot(dx,dz);if(d>0.01&&d<bestDist&&player.y-1.7<c.h+.5){best={dx,dz,d};bestDist=d}}if(best){player.vx=best.dx/best.d*7.5;player.vz=best.dz/best.d*7.5;player.vy=7.8;canJump=false;sliding=false}}}if((e.code==='ControlLeft'||e.code==='ControlRight')&&slideCooldown<=0&&!sliding){const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);let dx=-Math.sin(player.yaw)*f+Math.cos(player.yaw)*side,dz=-Math.cos(player.yaw)*f-Math.sin(player.yaw)*side;const len=Math.hypot(dx,dz);if(len<.01){dx=-Math.sin(player.yaw);dz=-Math.cos(player.yaw)}else{dx/=len;dz/=len}slideDirX=dx;slideDirZ=dz;sliding=true;slideTime=.62;slideCooldown=1.35}});
addEventListener('wheel',e=>{if(locked)cycleWeapon(e.deltaY>0?1:-1)},{passive:true});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{keys={};isFiring=false;sliding=false});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.025);const smooth=1-Math.exp(-dt*14);for(const avatar of remotes.values()){const u=avatar.userData;const dx=u.targetX-avatar.position.x,dz=u.targetZ-avatar.position.z;avatar.position.x+=dx*smooth;avatar.position.z+=dz*smooth;const yawDelta=Math.atan2(Math.sin(u.targetYaw-avatar.rotation.y),Math.cos(u.targetYaw-avatar.rotation.y));avatar.rotation.y+=yawDelta*smooth;const travel=Math.hypot(avatar.position.x-u.lastX,avatar.position.z-u.lastZ);u.lastX=avatar.position.x;u.lastZ=avatar.position.z;const moving=Math.min(1,travel/Math.max(dt,.001)*.18);u.walkPhase=(u.walkPhase||0)+dt*(5+moving*8);const swing=Math.sin(u.walkPhase)*.62*moving;for(let i=0;i<2;i++){u.limbs.arms[i].rotation.x=(i===0?1:-1)*swing;u.limbs.legs[i].rotation.x=(i===0?-1:1)*swing;}}if(reloadUntil&&performance.now()>=reloadUntil){const a=ammoState[gear],take=Math.min(ammoCapacity(gear)-a.mag,a.reserve);a.mag+=take;a.reserve-=take;reloadUntil=0;updateAmmo();say('Magazine reloaded')}const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);slideCooldown=Math.max(0,slideCooldown-dt);if(sliding){slideTime-=dt;if(slideTime<=0)sliding=false}let moveX=0,moveZ=0;if(sliding){moveX=slideDirX*15;moveZ=slideDirZ*15}else{let inputX=-Math.sin(player.yaw)*forward+Math.cos(player.yaw)*side,inputZ=-Math.cos(player.yaw)*forward-Math.sin(player.yaw)*side;const inputLen=Math.hypot(inputX,inputZ);if(inputLen>1){inputX/=inputLen;inputZ/=inputLen}const sprint=keys.ShiftLeft||keys.ShiftRight;const speed=sprint?10:7.5;moveX=inputX*speed;moveZ=inputZ*speed}const targetVX=moveX,targetVZ=moveZ;const accel=sliding?24:55;player.vx+=(targetVX-player.vx)*Math.min(1,accel*dt);player.vz+=(targetVZ-player.vz)*Math.min(1,accel*dt);if(!sliding&&forward===0&&side===0){const damping=Math.exp(-18*dt);player.vx*=damping;player.vz*=damping;if(Math.abs(player.vx)<.025)player.vx=0;if(Math.abs(player.vz)<.025)player.vz=0}if(isFiring)shoot(gear);movePlayer(player.vx*dt,player.vz*dt);player.vy-=18*dt;player.y+=player.vy*dt;if(player.vy<=0){for(const c of colliders){const inside=Math.abs(player.x-c.x)<c.w/2-.05&&Math.abs(player.z-c.z)<c.d/2-.05;if(inside&&player.y-1.7<c.h&&player.y-1.7>c.h-.65){player.y=c.h+1.7;player.vy=0;canJump=true;break}}}if(player.y<1.7){player.y=1.7;player.vy=0;canJump=true}camera.position.set(player.x,player.y-(sliding?.48:0),player.z);const sprinting=!!((keys.ShiftLeft||keys.ShiftRight)&&Math.abs(forward)+Math.abs(side)>0);sprintBlend+=(Number(sprinting)-sprintBlend)*Math.min(1,dt*9);const moveBob=Math.sin(performance.now()*.012)*.018*(Math.abs(forward)+Math.abs(side)>0?1:0);camera.fov+=(78+6*sprintBlend-camera.fov)*Math.min(1,dt*5);camera.updateProjectionMatrix();handRig.position.x=.42+Math.sin(performance.now()*.008)*(.012+sprintBlend*.018);handRig.position.y=(sliding?-.52:-.38)+moveBob-sprintBlend*.025;handRig.rotation.z=Math.sin(performance.now()*.009)*.012*sprintBlend;for(let i=projectiles.length-1;i>=0;i--){
const p=projectiles[i],def=gearDefs[p.gear],previous=p.mesh.position.clone();p.velocity.y-=def.gravity*dt;p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;
let remove=p.life<=0||Math.abs(p.mesh.position.x)>112||Math.abs(p.mesh.position.z)>112;
if(def.bounce>0&&p.mesh.position.y<.13&&p.bounces<3){p.mesh.position.y=.13;p.velocity.y=Math.abs(p.velocity.y)*def.bounce;p.velocity.x*=.82;p.velocity.z*=.82;p.bounces++}
if(p.owner===(peer?peer.id:'local')){for(const [id,target] of remotes){const targetPoint=target.position.clone().add(new THREE.Vector3(0,1.35,0));const segment=p.mesh.position.clone().sub(previous);const denom=Math.max(segment.lengthSq(),.000001);const t=Math.max(0,Math.min(1,targetPoint.clone().sub(previous).dot(segment)/denom));const closest=previous.clone().addScaledVector(segment,t);if(closest.distanceTo(targetPoint)<.62){if(def.special)triggerSpecial(p,def);sendAll({type:'hit',target:id,damage:def.category===2?0:20,attacker:getUsername()});player.score++;document.getElementById('score').textContent=player.score;document.getElementById('tags').textContent=player.score;remove=true;say('You tagged '+(target.userData.playerName||'a player')+'!');break}}}
if(p.owner!==(peer?peer.id:'local')){const dist=p.mesh.position.distanceTo(camera.position);if(dist<.85){if(def.special)triggerSpecial(p,def);remove=true;}}
if(!remove&&def.category===2&&!p.specialTriggered&&(p.mesh.position.y<=.28||projectileHitsMap(p)||p.life<=0)){triggerSpecial(p,def);p.specialTriggered=true;remove=true;}
 if(remove){scene.remove(p.mesh);projectiles.splice(i,1)}
}updateEffects(dt);if(performance.now()-lastSend>70){sendAll({type:'state',p:{x:player.x,z:player.z,yaw:player.yaw,name:getUsername()}});lastSend=performance.now()}renderer.render(scene,camera)}
const clock=new THREE.Clock();let lastSend=0;animate();counts();updateAmmo();updateHealth();
})();
