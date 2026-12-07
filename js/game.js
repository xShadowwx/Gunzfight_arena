
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { gearDefs as weaponDefinitions } from './weapons.js';
(()=>{

const mount=document.getElementById('game'),statusEl=document.getElementById('status');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bb3c5);scene.fog=new THREE.Fog(0x9bb3c5,28,75);
const camera=new THREE.PerspectiveCamera(78,innerWidth/innerHeight,.1,120);camera.position.set(0,1.7,12);scene.add(camera);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f3ff,0x66705f,2));
const sun=new THREE.DirectionalLight(0xfff1d5,2.3);sun.position.set(-9,18,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(color,rough=.8)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const floor=new THREE.Mesh(new THREE.BoxGeometry(44,.5,44),mat(0x77866f));floor.position.y=-.28;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(44,44,0x566b56,0x899780);grid.position.y=-.015;scene.add(grid);
function block(x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
const colliders=[];
function wall(x,z,w,d,h=3,color=0xc3b69b){block(x,h/2,z,w,h,d,color);colliders.push({x,z,w,d})}
wall(0,-22,44,1,4,0x8d9b9b);wall(0,22,44,1,4,0x8d9b9b);wall(-22,0,1,44,4,0x8d9b9b);wall(22,0,1,44,4,0x8d9b9b);
wall(-9,-8,5,2,2.2,0xb98f68);wall(9,-8,5,2,2.2,0xb98f68);wall(-9,8,5,2,2.2,0xb98f68);wall(9,8,5,2,2.2,0xb98f68);
wall(0,0,2,7,1.7,0xd0c5a8);wall(-15,0,2,5,2.6,0x9d8266);wall(15,0,2,5,2.6,0x9d8266);
for(let i=0;i<8;i++){const x=(i%4)*10-15,z=i<4?-15:15;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2,7),mat(0x75533c));trunk.position.set(x,1,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.25,8,7),mat(0x66845b));crown.position.set(x,2.5,z);crown.castShadow=true;scene.add(crown)}
// Stylized held arcade launcher built from simple shapes; no realistic weapon model.
const handRig=new THREE.Group();camera.add(handRig);handRig.position.set(.42,-.38,-.8);
const gearDefs=weaponDefinitions;

const categoryNames=['PRIMARY','SECONDARY','UTILITY'];
const categoryIndices=[Array.from({length:12},(_,i)=>i),Array.from({length:12},(_,i)=>i+12),Array.from({length:12},(_,i)=>i+24)];
const selectedByCategory=[0,3,6];
let activeCategory=0,gear=0,lastShot=0,isFiring=false,sliding=false,slideTime=0,slideCooldown=0,slideDirX=0,slideDirZ=0;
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
function selectCategory(n){activeCategory=n;gear=selectedByCategory[n];buildGear()}
function cycleWeapon(step=1){const list=categoryIndices[activeCategory],at=list.indexOf(gear);gear=list[(at+step+list.length)%list.length];selectedByCategory[activeCategory]=gear;buildGear()}
buildGear();
const player={x:0,z:12,y:1.7,vx:0,vz:0,vy:0,yaw:0,pitch:0,score:0,health:100};
const remotes=new Map(),projectiles=[],effects=[];let flashAlpha=0,peer=null,hostMode=false,conns=new Map(),keys={},locked=false,canJump=true;
function say(s){statusEl.textContent=s}
function counts(){document.getElementById('players').textContent=1+remotes.size;document.getElementById('score').textContent=player.score;document.getElementById('tags').textContent=player.score}
function sendAll(d){for(const c of conns.values())if(c.open)c.send(d)}
function relay(from,d){for(const [id,c] of conns)if(id!==from&&c.open)c.send(d)}
function addRemote(id,p){let obj=remotes.get(id);if(!obj){obj=new THREE.Group();const torso=new THREE.Mesh(new THREE.BoxGeometry(.65,1.1,.38),mat(0x4d8fca));torso.position.y=1;obj.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),mat(0xf0c9a6));head.position.y=1.72;obj.add(head);obj.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(obj);remotes.set(id,obj)}obj.position.set(p.x,0,p.z);obj.rotation.y=p.yaw||0;counts()}
function removeRemote(id){const o=remotes.get(id);if(o){scene.remove(o);remotes.delete(id);counts()}}
function setupConn(c,hostSide){c.on('open',()=>{conns.set(c.peer,c);if(hostSide){c.send({type:'welcome',p:{x:player.x,z:player.z,yaw:player.yaw}});for(const [id,o] of remotes)c.send({type:'state',id,p:{x:o.position.x,z:o.position.z,yaw:o.rotation.y}})}else say('Connected to room!');counts()});c.on('data',d=>{if(!d)return;if(d.type==='state'){addRemote(c.peer,d.p);if(hostMode)relay(c.peer,d)}if(d.type==='shot'){spawnShot(d.p,d.gear,d.owner,false);if(hostMode)relay(c.peer,d)}if(d.type==='welcome'){addRemote(c.peer,d.p);say('Joined the arena!')}if(d.type==='leave')removeRemote(d.id)});c.on('close',()=>{conns.delete(c.peer);removeRemote(c.peer);say('A player disconnected')});c.on('error',()=>say('Connection issue — try again'))}
function makePeer(){if(!window.Peer){say('Multiplayer service did not load');return null}return new Peer()}
document.getElementById('host').onclick=()=>{if(peer)peer.destroy();conns.clear();remotes.forEach((o)=>scene.remove(o));remotes.clear();hostMode=true;peer=makePeer();if(!peer)return;say('Creating room…');peer.on('open',id=>{document.getElementById('room').value=id;say('Room ready — share your code')});peer.on('connection',c=>setupConn(c,true));peer.on('error',e=>say('Room error: '+e.type))};
document.getElementById('join').onclick=()=>{const id=document.getElementById('room').value.trim();if(!id){say('Enter a room code');return}if(peer)peer.destroy();conns.clear();hostMode=false;peer=makePeer();if(!peer)return;say('Connecting…');peer.on('open',()=>setupConn(peer.connect(id,{reliable:true}),false));peer.on('error',e=>say('Could not join: '+e.type))};
document.getElementById('copy').onclick=async()=>{const id=document.getElementById('room').value.trim();if(!id){say('Create a room first');return}try{await navigator.clipboard.writeText(id);say('Room code copied')}catch{say('Copy the room code from the box')}};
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
const now=performance.now(),def=gearDefs[slot];if(now-lastShot<def.rate)return;lastShot=now;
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
function collides(x,z){const r=.42;return colliders.some(c=>Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.d/2+r)}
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
function lock(){renderer.domElement.requestPointerLock?.()}
document.getElementById('play').onclick=()=>{document.getElementById('start').style.display='none';lock()};document.getElementById('settingsBtn').onclick=()=>{const p=document.getElementById('settingsPanel');p.style.display=p.style.display==='none'?'block':'none'};document.querySelectorAll('.queueBtn').forEach(b=>b.onclick=()=>{const mode=b.dataset.mode;if(!peer){say('Create or join a party room first to queue with friends. Practice Range is available solo.');return}if(conns.size<1){say('Waiting in '+mode+' queue · Invite a friend with your room code');return}document.getElementById('start').style.display='none';say(mode+' match starting — party connected');lock()});document.getElementById('quality').onchange=e=>{renderer.setPixelRatio(Math.min(devicePixelRatio,e.target.value==='low'?1:e.target.value==='medium'?1.5:2))};
renderer.domElement.addEventListener('click',()=>{if(!locked)lock()});renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());renderer.domElement.addEventListener('mousedown',e=>{if(!locked)return;if(e.button===0)isFiring=true;if(e.button===2)shoot(selectedByCategory[1])});document.addEventListener('mouseup',e=>{if(e.button===0)isFiring=false});document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(!locked){isFiring=false;keys={};sliding=false;slideTime=0}});
document.addEventListener('mousemove',e=>{if(!locked)return;const sens=Number(document.getElementById('sens')?.value||1);player.yaw-=e.movementX*.0018*sens;player.pitch-=e.movementY*.0018*sens;player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch));camera.rotation.order='YXZ';camera.rotation.set(player.pitch,player.yaw,0,'YXZ')});
addEventListener('keydown',e=>{if(!locked)return;if(['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(['Digit1','Digit2','Digit3'].includes(e.code))selectCategory(Number(e.code.slice(-1))-1);if(e.code==='KeyQ')cycleWeapon(1);if(e.code==='Space'&&canJump){player.vy=7.2;canJump=false}if((e.code==='ControlLeft'||e.code==='ControlRight')&&slideCooldown<=0&&!sliding){const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);let dx=-Math.sin(player.yaw)*f+Math.cos(player.yaw)*side,dz=-Math.cos(player.yaw)*f-Math.sin(player.yaw)*side;const len=Math.hypot(dx,dz);if(len<.01){dx=-Math.sin(player.yaw);dz=-Math.cos(player.yaw)}else{dx/=len;dz/=len}slideDirX=dx;slideDirZ=dz;sliding=true;slideTime=.62;slideCooldown=1.35}});
addEventListener('wheel',e=>{if(locked)cycleWeapon(e.deltaY>0?1:-1)},{passive:true});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{keys={};isFiring=false;sliding=false});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.025);const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);slideCooldown=Math.max(0,slideCooldown-dt);if(sliding){slideTime-=dt;if(slideTime<=0)sliding=false}let moveX=0,moveZ=0;if(sliding){moveX=slideDirX*15;moveZ=slideDirZ*15}else{let inputX=-Math.sin(player.yaw)*forward+Math.cos(player.yaw)*side,inputZ=-Math.cos(player.yaw)*forward-Math.sin(player.yaw)*side;const inputLen=Math.hypot(inputX,inputZ);if(inputLen>1){inputX/=inputLen;inputZ/=inputLen}const sprint=keys.ShiftLeft||keys.ShiftRight;const speed=sprint?10:7.5;moveX=inputX*speed;moveZ=inputZ*speed}const targetVX=moveX,targetVZ=moveZ;const accel=sliding?24:55;player.vx+=(targetVX-player.vx)*Math.min(1,accel*dt);player.vz+=(targetVZ-player.vz)*Math.min(1,accel*dt);if(!sliding&&forward===0&&side===0){const damping=Math.exp(-18*dt);player.vx*=damping;player.vz*=damping;if(Math.abs(player.vx)<.025)player.vx=0;if(Math.abs(player.vz)<.025)player.vz=0}if(isFiring)shoot(gear);movePlayer(player.vx*dt,player.vz*dt);player.vy-=18*dt;player.y+=player.vy*dt;if(player.y<1.7){player.y=1.7;player.vy=0;canJump=true}camera.position.set(player.x,player.y-(sliding?.48:0),player.z);handRig.position.x=.42+Math.sin(performance.now()*.008)*.012;handRig.position.y=sliding?-.52:-.38;for(let i=projectiles.length-1;i>=0;i--){
const p=projectiles[i],def=gearDefs[p.gear];p.velocity.y-=def.gravity*dt;p.mesh.position.addScaledVector(p.velocity,dt);p.life-=dt;
let remove=p.life<=0||Math.abs(p.mesh.position.x)>23||Math.abs(p.mesh.position.z)>23;
if(def.bounce>0&&p.mesh.position.y<.13&&p.bounces<3){p.mesh.position.y=.13;p.velocity.y=Math.abs(p.velocity.y)*def.bounce;p.velocity.x*=.82;p.velocity.z*=.82;p.bounces++}
if(p.owner===(peer?peer.id:'local')){for(const [id,target] of remotes){const targetPoint=target.position.clone().add(new THREE.Vector3(0,1,0));if(p.mesh.position.distanceTo(targetPoint)<.72){if(def.special)triggerSpecial(p,def);player.score++;document.getElementById('score').textContent=player.score;document.getElementById('tags').textContent=player.score;remove=true;say('Nice tag!');break}}}
if(p.owner!==(peer?peer.id:'local')){const dist=p.mesh.position.distanceTo(camera.position);if(dist<.75){if(def.special)triggerSpecial(p,def);player.score++;document.getElementById('score').textContent=player.score;document.getElementById('tags').textContent=player.score;remove=true;say('Tagged! Keep moving!')}}
if(remove){scene.remove(p.mesh);projectiles.splice(i,1)}
}if(performance.now()-lastSend>70){sendAll({type:'state',p:{x:player.x,z:player.z,yaw:player.yaw}});lastSend=performance.now()}renderer.render(scene,camera)}
const clock=new THREE.Clock();let lastSend=0;animate();counts();
})();
