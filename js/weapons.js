export const gearDefs = [
  {name:'Striker',role:'ASSAULT RIFLE',category:0,model:'striker',asset:1,color:0xe6a34d,rate:135,speed:62,spread:.012,radius:.12,gravity:0,bounce:0,mag:24,reserve:120,info:'Automatic · balanced range'},
  {name:'Vortex',role:'SMG',category:0,model:'tempest',asset:6,color:0x56c6e8,rate:78,speed:52,spread:.03,radius:.085,gravity:0,bounce:0,mag:32,reserve:160,info:'Very fast fire · mobile'},
  {name:'Phantom',role:'SNIPER',category:0,model:'longshot',asset:7,color:0x9b8be8,rate:850,speed:100,spread:.0004,radius:.19,gravity:0,bounce:0,mag:5,reserve:30,info:'Precision shot · long range'},
  {name:'Sidekick',role:'PISTOL',category:1,model:'sidekick',asset:13,color:0x8db7d7,rate:280,speed:56,spread:.012,radius:.095,gravity:0,bounce:0,mag:12,reserve:72,info:'Semi-auto · quick swap'},
  {name:'Pulse',role:'MACHINE PISTOL',category:1,model:'burst',asset:15,color:0x75e0bd,rate:105,speed:48,spread:.026,radius:.075,gravity:0,bounce:0,mag:20,reserve:100,info:'Automatic · compact'},
  {name:'Nova',role:'HAND CANNON',category:1,model:'nova',asset:24,color:0xf1c66d,rate:650,speed:72,spread:.006,radius:.16,gravity:0,bounce:0,mag:6,reserve:36,info:'Heavy single shots'},
  {name:'Shockwave',role:'UTILITY',category:2,model:'shockwave',asset:25,color:0x69d9f0,rate:900,speed:20,spread:.008,radius:.24,gravity:9,bounce:0,mag:2,reserve:8,info:'Pushes nearby players away',special:'shockwave'},
  {name:'Smoke Pod',role:'UTILITY',category:2,model:'smoke_pod',asset:26,color:0x9aa8ad,rate:1100,speed:17,spread:.01,radius:.22,gravity:9,bounce:0,mag:2,reserve:8,info:'Creates a temporary smoke cloud',special:'smoke'},
  {name:'Foam Wall',role:'UTILITY',category:2,model:'foam_wall',asset:30,color:0xb9e6ed,rate:1250,speed:16,spread:.006,radius:.25,gravity:9,bounce:0,mag:2,reserve:8,info:'Deploys temporary protective cover',special:'foam'}
];
export const categoryNames = ['PRIMARY','SECONDARY','UTILITY'];
export const categoryIndices = [[0,1,2],[3,4,5],[6,7,8]];
export const selectedByCategory = [0,3,6];
